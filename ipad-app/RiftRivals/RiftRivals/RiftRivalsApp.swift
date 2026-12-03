import SwiftUI

@main
struct RiftRivalsApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(true)
                .persistentSystemOverlays(.hidden)
                .onAppear {
                    // Keep the screen awake while playing.
                    UIApplication.shared.isIdleTimerDisabled = true
                }
        }
    }
}
