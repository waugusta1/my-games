# Rift Rivals: iPad app

A 1v1 arena battle game for two iPads. The iPads connect directly to each other
(Apple Multipeer Connectivity: Bluetooth + peer-to-peer Wi-Fi), so it works on a
road trip with **no internet and no Wi-Fi network**.

## Install it on both iPads (free, needs the Mac)

1. On the Mac, install **Xcode** from the Mac App Store (free, large download).
2. Download this folder (`ipad-app/RiftRivals`) to the Mac and double-click
   `RiftRivals.xcodeproj`.
3. In Xcode: **Settings > Accounts > +** and sign in with your Apple ID.
4. Click **RiftRivals** in the left list, then the **Signing & Capabilities** tab.
   Set **Team** to your name (Personal Team). If it says the bundle ID is taken,
   change `com.waugusta1.riftrivals` to something unique like
   `com.yourname.riftrivals`.
5. Plug in an iPad with a cable and tap **Trust** on the iPad.
6. On the iPad: **Settings > Privacy & Security > Developer Mode > On** (it restarts).
7. In Xcode, choose the iPad at the top, then press **Run** (the play button).
8. The first time, the iPad says "Untrusted Developer": go to
   **Settings > General > VPN & Device Management**, tap your Apple ID, and tap **Trust**.
9. Do the same for the second iPad.

The free Apple ID version stops opening after **7 days**. Plug the iPad in and press
Run again to refresh it. Don't delete the app first, or the saved progress is lost.

## Playing a duel

- Both iPads: Wi-Fi **on** and Bluetooth **on** (they don't need to be connected to
  any network). Allow "Local Network" when the app asks.
- iPad 1: **Duel > Host a battle**. iPad 2: **Duel > Join a battle**, then tap the name.
- Each picks a fighter, the host picks the arena, both tap **Ready**.

## Files

- `RiftRivals/game.html`: the whole game (also playable in a browser for Trials/Practice)
- `RiftRivals/PeerLink.swift`: the direct iPad-to-iPad connection
- `RiftRivals/GameView.swift`: shows the game and connects it to PeerLink
