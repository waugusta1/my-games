import SwiftUI
import WebKit

/// Shows the game (game.html) full screen and connects it to PeerLink.
struct GameView: UIViewRepresentable {
    func makeCoordinator() -> GameBridge { GameBridge() }

    func makeUIView(context: Context) -> WKWebView {
        let bridge = context.coordinator
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let controller = WKUserContentController()
        // Give the game its saved progress before any of its code runs.
        let saved = UserDefaults.standard.string(forKey: GameBridge.saveKey) ?? ""
        let script = "window.__RR_SAVE = \(GameBridge.jsString(saved.isEmpty ? nil : saved));"
        controller.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        controller.add(bridge, name: "rr")
        config.userContentController = controller

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.isScrollEnabled = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 16.4, *) { web.isInspectable = true }
        bridge.webView = web

        if let url = Bundle.main.url(forResource: "game", withExtension: "html") {
            web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return web
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// Receives messages from the game's JavaScript and sends events back.
final class GameBridge: NSObject, WKScriptMessageHandler {
    static let saveKey = "riftrivals_save"
    weak var webView: WKWebView?

    lazy var link: PeerLink = {
        let l = PeerLink()
        l.onEvent = { [weak self] event in self?.sendToGame(event) }
        return l
    }()

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else { return }
        switch cmd {
        case "save":
            if let data = body["data"] as? String {
                UserDefaults.standard.set(data, forKey: Self.saveKey)
            }
        case "host":
            link.host(name: body["name"] as? String ?? "Player")
        case "join":
            link.join(name: body["name"] as? String ?? "Player")
        case "invite":
            if let peer = body["peer"] as? String { link.invite(peerKey: peer) }
        case "send":
            if let data = body["data"] as? String {
                let reliable = (body["reliable"] as? Bool) ?? false
                link.send(data, reliable: reliable)
            }
        case "stop":
            link.stop()
        default:
            break
        }
    }

    /// Calls RRNet.onNative(event) inside the game.
    func sendToGame(_ event: [String: Any]) {
        guard let webView = webView,
              JSONSerialization.isValidJSONObject(event),
              let data = try? JSONSerialization.data(withJSONObject: event),
              let json = String(data: data, encoding: .utf8) else { return }
        let js = "window.RRNet && window.RRNet.onNative(\(json));"
        if Thread.isMainThread {
            webView.evaluateJavaScript(js, completionHandler: nil)
        } else {
            DispatchQueue.main.async { webView.evaluateJavaScript(js, completionHandler: nil) }
        }
    }

    /// Turns a Swift string into a safe JavaScript string literal (or null).
    static func jsString(_ value: String?) -> String {
        guard let value = value,
              let data = try? JSONEncoder().encode(value),
              let literal = String(data: data, encoding: .utf8) else { return "null" }
        return literal
    }
}
