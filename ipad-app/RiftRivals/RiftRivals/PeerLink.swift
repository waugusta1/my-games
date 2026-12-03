import Foundation
import MultipeerConnectivity

/// Connects two iPads directly with Apple's Multipeer Connectivity.
/// Works with no internet and no Wi-Fi network: it uses peer-to-peer Wi-Fi
/// and Bluetooth, so both iPads only need Wi-Fi and Bluetooth switched on.
final class PeerLink: NSObject {
    /// Must match NSBonjourServices in Info.plist (_rift-rivals._tcp / _udp).
    static let serviceType = "rift-rivals"

    /// Events for the game: peers, connected, disconnected, data, error.
    var onEvent: (([String: Any]) -> Void)?

    private var myPeerID: MCPeerID?
    private var session: MCSession?
    private var advertiser: MCNearbyServiceAdvertiser?
    private var browser: MCNearbyServiceBrowser?
    private var found: [String: MCPeerID] = [:]
    private var connectedPeer: MCPeerID?
    private var hosting = false

    // MARK: Commands from the game

    func host(name: String) {
        stop()
        makeSession(name: name)
        hosting = true
        guard let me = myPeerID else { return }
        let adv = MCNearbyServiceAdvertiser(peer: me, discoveryInfo: nil, serviceType: Self.serviceType)
        adv.delegate = self
        adv.startAdvertisingPeer()
        advertiser = adv
    }

    func join(name: String) {
        stop()
        makeSession(name: name)
        hosting = false
        guard let me = myPeerID else { return }
        let br = MCNearbyServiceBrowser(peer: me, serviceType: Self.serviceType)
        br.delegate = self
        br.startBrowsingForPeers()
        browser = br
        emitPeers()
    }

    func invite(peerKey: String) {
        guard let peer = found[peerKey], let session = session, let browser = browser else { return }
        browser.invitePeer(peer, to: session, withContext: nil, timeout: 20)
    }

    func send(_ text: String, reliable: Bool) {
        guard let session = session, let peer = connectedPeer, let data = text.data(using: .utf8) else { return }
        try? session.send(data, toPeers: [peer], with: reliable ? .reliable : .unreliable)
    }

    func stop() {
        advertiser?.stopAdvertisingPeer()
        advertiser?.delegate = nil
        advertiser = nil
        browser?.stopBrowsingForPeers()
        browser?.delegate = nil
        browser = nil
        session?.delegate = nil
        session?.disconnect()
        session = nil
        connectedPeer = nil
        found = [:]
        hosting = false
    }

    // MARK: Helpers

    private func makeSession(name: String) {
        var clean = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(30))
        if clean.isEmpty { clean = "Player" }
        if myPeerID == nil || myPeerID?.displayName != clean {
            myPeerID = MCPeerID(displayName: clean)
        }
        guard let me = myPeerID else { return }
        let s = MCSession(peer: me, securityIdentity: nil, encryptionPreference: .none)
        s.delegate = self
        session = s
    }

    private func key(for peer: MCPeerID) -> String { String(peer.hash) }

    private func emit(_ event: [String: Any]) {
        if Thread.isMainThread {
            onEvent?(event)
        } else {
            DispatchQueue.main.async { self.onEvent?(event) }
        }
    }

    private func emitPeers() {
        let list: [[String: String]] = found
            .map { ["id": $0.key, "name": $0.value.displayName] }
            .sorted { ($0["name"] ?? "") < ($1["name"] ?? "") }
        emit(["ev": "peers", "list": list])
    }
}

// MARK: - Session

extension PeerLink: MCSessionDelegate {
    func session(_ session: MCSession, peer peerID: MCPeerID, didChange state: MCSessionState) {
        DispatchQueue.main.async {
            guard session === self.session else { return }
            switch state {
            case .connected:
                if self.connectedPeer == nil {
                    self.connectedPeer = peerID
                    self.advertiser?.stopAdvertisingPeer()
                    self.browser?.stopBrowsingForPeers()
                    self.emit(["ev": "connected", "name": peerID.displayName, "role": self.hosting ? "host" : "client"])
                }
            case .notConnected:
                if self.connectedPeer == peerID {
                    self.connectedPeer = nil
                    self.emit(["ev": "disconnected"])
                } else if !self.hosting && self.connectedPeer == nil {
                    self.emit(["ev": "error", "msg": "Could not connect. Tap the battle again."])
                }
            case .connecting:
                break
            @unknown default:
                break
            }
        }
    }

    func session(_ session: MCSession, didReceive data: Data, fromPeer peerID: MCPeerID) {
        guard let text = String(data: data, encoding: .utf8) else { return }
        emit(["ev": "data", "data": text])
    }

    func session(_ session: MCSession, didReceive stream: InputStream, withName streamName: String, fromPeer peerID: MCPeerID) {}
    func session(_ session: MCSession, didStartReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, with progress: Progress) {}
    func session(_ session: MCSession, didFinishReceivingResourceWithName resourceName: String, fromPeer peerID: MCPeerID, at localURL: URL?, withError error: Error?) {}
}

// MARK: - Hosting (advertiser)

extension PeerLink: MCNearbyServiceAdvertiserDelegate {
    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didReceiveInvitationFromPeer peerID: MCPeerID, withContext context: Data?, invitationHandler: @escaping (Bool, MCSession?) -> Void) {
        DispatchQueue.main.async {
            let accept = self.hosting && self.connectedPeer == nil && self.session != nil
            invitationHandler(accept, accept ? self.session : nil)
        }
    }

    func advertiser(_ advertiser: MCNearbyServiceAdvertiser, didNotStartAdvertisingPeer error: Error) {
        emit(["ev": "error", "msg": "Could not start hosting. Check that Wi-Fi and Bluetooth are on."])
    }
}

// MARK: - Joining (browser)

extension PeerLink: MCNearbyServiceBrowserDelegate {
    func browser(_ browser: MCNearbyServiceBrowser, foundPeer peerID: MCPeerID, withDiscoveryInfo info: [String: String]?) {
        DispatchQueue.main.async {
            self.found[self.key(for: peerID)] = peerID
            self.emitPeers()
        }
    }

    func browser(_ browser: MCNearbyServiceBrowser, lostPeer peerID: MCPeerID) {
        DispatchQueue.main.async {
            self.found.removeValue(forKey: self.key(for: peerID))
            self.emitPeers()
        }
    }

    func browser(_ browser: MCNearbyServiceBrowser, didNotStartBrowsingForPeers error: Error) {
        emit(["ev": "error", "msg": "Could not look for battles. Check that Wi-Fi and Bluetooth are on."])
    }
}
