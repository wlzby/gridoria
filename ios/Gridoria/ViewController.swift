import UIKit
import WebKit
import AudioToolbox
import UserNotifications
import GameKit
import StoreKit

class ViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, UIScrollViewDelegate, StoreKitManagerDelegate, GKGameCenterControllerDelegate {

    private var webView: WKWebView!
    private var bgImageView: UIImageView!
    private var hasStartedStartupFlow = false
    private let lightHaptic = UIImpactFeedbackGenerator(style: .light)
    private let mediumHaptic = UIImpactFeedbackGenerator(style: .medium)
    private let heavyHaptic = UIImpactFeedbackGenerator(style: .heavy)
    private let notifHaptic = UINotificationFeedbackGenerator()

    override var prefersStatusBarHidden: Bool { return true }
    override var prefersHomeIndicatorAutoHidden: Bool { return true }
    override var preferredStatusBarUpdateAnimation: UIStatusBarAnimation { return .fade }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { return .all }

    // MARK: - View Lifecycle
    override func viewDidLoad() {
        super.viewDidLoad()

        // 1. Native full-screen background (fills BEHIND notch & home bar)
        setupNativeBackground()

        // 2. WKWebView on top (transparent background)
        setupWebView()

        // 3. Setup StoreKit Manager
        if #available(iOS 15.0, *) {
            StoreKitManager.shared.delegate = self
        }

        // 4. Load game (ATT, notifications, and Game Center run once view appears so prompts never collide)
        loadLocalGame()
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        setNeedsStatusBarAppearanceUpdate()
        setNeedsUpdateOfHomeIndicatorAutoHidden()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        injectSafeAreaValues()
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        injectSafeAreaValues()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        injectSafeAreaValues()

        // Request ATT first when active, then start AdMob and secondary system prompts
        if !hasStartedStartupFlow {
            hasStartedStartupFlow = true
            AdManagerIOS.shared.initialize { [weak self] in
                guard let self = self else { return }
                self.setupLocalNotifications()
                self.authenticateLocalPlayer()
            }
        }

        // Enable Apple Game Center Access Point only when requested by UI (avoid overlapping game buttons)
        if #available(iOS 14.0, *) {
            GKAccessPoint.shared.location = .topLeading
            GKAccessPoint.shared.showHighlights = false
            GKAccessPoint.shared.isActive = false
        }
    }

    // MARK: - Native Background Layer
    private func setupNativeBackground() {
        // Dark forest green base — fills the entire view including behind notch/home bar
        view.backgroundColor = UIColor(red: 8/255, green: 20/255, blue: 12/255, alpha: 1.0)

        // Try to load Royal Forest background image from bundle first
        let forestImageURL = Bundle.main.url(forResource: "royal_forest_bg", withExtension: "webp", subdirectory: "www")
            ?? Bundle.main.url(forResource: "forest_theme_bg", withExtension: "webp", subdirectory: "www")
            ?? Bundle.main.url(forResource: "forest_theme_bg", withExtension: "png", subdirectory: "www")
            ?? Bundle.main.url(forResource: "forest_theme_bg", withExtension: "jpg", subdirectory: "www")
            ?? Bundle.main.url(forResource: "forest_theme_bg", withExtension: "png")

        bgImageView = UIImageView(frame: view.bounds)
        bgImageView.contentMode = .scaleAspectFill
        bgImageView.clipsToBounds = true
        bgImageView.autoresizingMask = [.flexibleWidth, .flexibleHeight]

        if let imgURL = forestImageURL, let img = UIImage(contentsOfFile: imgURL.path) {
            bgImageView.image = img
        } else {
            // Fallback gradient layer if image not found
            let gradient = CAGradientLayer()
            gradient.frame = view.bounds
            gradient.colors = [
                UIColor(red: 8/255, green: 20/255, blue: 12/255, alpha: 1.0).cgColor,
                UIColor(red: 5/255, green: 46/255, blue: 22/255, alpha: 1.0).cgColor,
                UIColor(red: 8/255, green: 20/255, blue: 12/255, alpha: 1.0).cgColor
            ]
            gradient.locations = [0.0, 0.5, 1.0]
            bgImageView.layer.addSublayer(gradient)
        }

        view.addSubview(bgImageView)
        // Stretch to ALL edges — not safe area — so it fills behind notch & home bar
        bgImageView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            bgImageView.topAnchor.constraint(equalTo: view.topAnchor),
            bgImageView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bgImageView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            bgImageView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }

    // MARK: - WKWebView Setup
    private func setupWebView() {
        let contentController = WKUserContentController()
        contentController.add(self, name: "iosBridge")

        // Inject resolved app bundle localization early so WebView UI always matches InfoPlist.strings permission dialogs
        let langCode = Bundle.main.preferredLocalizations.first ?? "en"
        let langScript = WKUserScript(
            source: "window.nativeSystemLanguage = '\(langCode)';",
            injectionTime: .atDocumentStart,
            forMainFrameOnly: true
        )
        contentController.addUserScript(langScript)

        let config = WKWebViewConfiguration()
        config.userContentController = contentController
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.defaultWebpagePreferences.allowsContentJavaScript = true

        let wv = WKWebView(frame: view.bounds, configuration: config)
        if #available(iOS 16.4, *) { wv.isInspectable = true }
        wv.navigationDelegate = self
        wv.uiDelegate = self
        // Transparent — native bgImageView shows through
        wv.isOpaque = false
        wv.backgroundColor = .clear
        wv.scrollView.backgroundColor = .clear
        wv.scrollView.bounces = false
        wv.scrollView.alwaysBounceVertical = false
        wv.scrollView.alwaysBounceHorizontal = false
        wv.scrollView.isScrollEnabled = false
        wv.scrollView.delegate = self
        wv.scrollView.minimumZoomScale = 1.0
        wv.scrollView.maximumZoomScale = 1.0
        wv.scrollView.bouncesZoom = false
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        if #available(iOS 13.0, *) {
            wv.scrollView.automaticallyAdjustsScrollIndicatorInsets = false
        }
        for gesture in wv.scrollView.gestureRecognizers ?? [] {
            if let tap = gesture as? UITapGestureRecognizer, tap.numberOfTapsRequired == 2 {
                tap.isEnabled = false
            }
            if let pinch = gesture as? UIPinchGestureRecognizer {
                pinch.isEnabled = false
            }
        }
        wv.translatesAutoresizingMaskIntoConstraints = false

        view.addSubview(wv)
        // Fill the full view (not safeAreaLayoutGuide)
        NSLayoutConstraint.activate([
            wv.topAnchor.constraint(equalTo: view.topAnchor),
            wv.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            wv.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            wv.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        self.webView = wv
    }

    // MARK: - UIScrollViewDelegate (Block any zooming / scaling)
    func viewForZooming(in scrollView: UIScrollView) -> UIView? {
        return nil
    }

    // MARK: - Inject Native Safe Area Values
    private var lastInjectedInsets: UIEdgeInsets = .zero

    private func injectSafeAreaValues() {
        guard webView != nil else { return }
        let windowInsets = view.window?.safeAreaInsets ?? view.safeAreaInsets
        let top = max(windowInsets.top, view.safeAreaInsets.top, 24.0)
        let bottom = max(windowInsets.bottom, view.safeAreaInsets.bottom, 28.0)
        let left = max(windowInsets.left, view.safeAreaInsets.left)
        let right = max(windowInsets.right, view.safeAreaInsets.right)
        let currentInsets = UIEdgeInsets(top: top, left: left, bottom: bottom, right: right)
        guard currentInsets != lastInjectedInsets else { return }
        lastInjectedInsets = currentInsets

        let js = """
            (function() {
                if (!document || !document.documentElement) return;
                var r = document.documentElement.style;
                if (!r) return;
                r.setProperty('--sat', '\(top)px');
                r.setProperty('--sab', '\(bottom)px');
                r.setProperty('--sal', '\(left)px');
                r.setProperty('--sar', '\(right)px');
                var vh = window.innerHeight * 0.01;
                r.setProperty('--vh', vh + 'px');
            })();
        """
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    // MARK: - Load Game HTML
    private func loadLocalGame() {
        let bundle = Bundle.main
        let fm = FileManager.default

        let candidates: [URL?] = [
            bundle.url(forResource: "index", withExtension: "html", subdirectory: "www"),
            bundle.url(forResource: "index", withExtension: "html"),
            bundle.resourceURL?.appendingPathComponent("www/index.html"),
            bundle.bundleURL.appendingPathComponent("www/index.html"),
            bundle.bundleURL.appendingPathComponent("index.html")
        ]

        var htmlURL: URL?
        for candidate in candidates {
            if let url = candidate, fm.fileExists(atPath: url.path) {
                htmlURL = url
                break
            }
        }

        if htmlURL == nil, let resourceURL = bundle.resourceURL {
            let enumerator = fm.enumerator(at: resourceURL, includingPropertiesForKeys: nil)
            while let file = enumerator?.nextObject() as? URL {
                if file.lastPathComponent == "index.html" {
                    htmlURL = file
                    break
                }
            }
        }

        guard let url = htmlURL else {
            print("❌ FATAL: index.html not found in bundle at \(bundle.bundlePath)")
            return
        }

        print("✅ Loading game from: \(url.path)")
        webView.loadFileURL(url, allowingReadAccessTo: bundle.bundleURL)
    }

    // MARK: - WKNavigationDelegate
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        print("✅ WebView loaded successfully")
        injectSafeAreaValues()
        // Inject resolved app bundle localization & make HTML & body transparent so native bgImageView shows through
        let langCode = Bundle.main.preferredLocalizations.first ?? "en"
        let transparentJS = """
            window.nativeSystemLanguage = '\(langCode)';
            if (window.i18n && typeof window.i18n.setLanguage === 'function') {
                window.i18n.setLanguage('\(langCode)');
            }
            if (document.documentElement) document.documentElement.style.setProperty('background', 'transparent', 'important');
            if (document.body) document.body.style.setProperty('background', 'transparent', 'important');
        """
        webView.evaluateJavaScript(transparentJS, completionHandler: nil)

        if #available(iOS 15.0, *) {
            let loaded = StoreKitManager.shared.getLoadedPrices()
            if !loaded.isEmpty {
                storeKitDidLoadPrices(prices: loaded)
            }
        }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        print("❌ WebView navigation failed: \(error)")
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        print("❌ WebView provisional navigation failed: \(error)")
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        print("⚠️ WKWebView WebContent process terminated (memory pressure). Reloading game...")
        loadLocalGame()
    }

    // MARK: - JS Bridge
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "iosBridge",
              let body = message.body as? [String: Any],
              let action = body["action"] as? String else { return }

        switch action {
        case "haptic":
            triggerHaptic(type: body["type"] as? String ?? "medium")

        case "setBannerVisible":
            break

        case "showInterstitialAd":
            AdManagerIOS.shared.showInterstitialAd(from: self)

        case "showRewardedAd":
            let rewardType = body["rewardType"] as? String ?? "reward"
            let escapedReward = rewardType.replacingOccurrences(of: "'", with: "\\'")
            AdManagerIOS.shared.showRewardedAd(
                from: self,
                rewardType: rewardType,
                onReward: { [weak self] in
                    let js = "if(typeof window.onRewardedAdSuccess==='function') window.onRewardedAdSuccess('\(escapedReward)');"
                    self?.webView.evaluateJavaScript(js, completionHandler: nil)
                },
                onFail: { [weak self] errorMsg in
                    let escapedErr = errorMsg.replacingOccurrences(of: "'", with: "\\'").replacingOccurrences(of: "\n", with: " ")
                    let js = "if(typeof window.onRewardedAdFailed==='function') window.onRewardedAdFailed('\(escapedReward)','\(escapedErr)');"
                    self?.webView.evaluateJavaScript(js, completionHandler: nil)
                }
            )

        case "buyProduct":
            if let productId = body["productId"] as? String {
                if #available(iOS 15.0, *) {
                    Task {
                        await StoreKitManager.shared.purchase(productId: productId)
                    }
                } else {
                    let isTr = (Locale.preferredLanguages.first ?? "en").lowercased().hasPrefix("tr")
                    storeKitDidFailPurchase(productId: productId, error: isTr ? "iOS 15.0 veya üzeri gereklidir." : "iOS 15.0 or higher is required.")
                }
            }

        case "restorePurchases":
            if #available(iOS 15.0, *) {
                Task {
                    await StoreKitManager.shared.restorePurchases()
                }
            } else {
                let isTr = (Locale.preferredLanguages.first ?? "en").lowercased().hasPrefix("tr")
                storeKitDidFailPurchase(productId: "restore", error: isTr ? "iOS 15.0 veya üzeri gereklidir." : "iOS 15.0 or higher is required.")
            }

        case "getProductPrices":
            if #available(iOS 15.0, *) {
                let prices = StoreKitManager.shared.getLoadedPrices()
                if !prices.isEmpty {
                    storeKitDidLoadPrices(prices: prices)
                } else {
                    Task {
                        await StoreKitManager.shared.fetchProducts()
                    }
                }
            }

        case "scheduleNotification":
            setupLocalNotifications()

        case "setNotificationsEnabled":
            let enabled = body["enabled"] as? Bool ?? true
            UserDefaults.standard.set(enabled, forKey: "gridoria_notifications_enabled")
            if enabled {
                setupLocalNotifications()
            } else {
                UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
            }

        case "setGameCenterBadgeVisible":
            let visible = body["visible"] as? Bool ?? false
            if #available(iOS 14.0, *) {
                DispatchQueue.main.async {
                    GKAccessPoint.shared.isActive = visible && GKLocalPlayer.local.isAuthenticated
                }
            }

        case "shareText":
            let text = body["text"] as? String ?? ""
            if !text.isEmpty {
                DispatchQueue.main.async { [weak self] in
                    guard let self = self else { return }
                    let vc = UIActivityViewController(activityItems: [text], applicationActivities: nil)
                    if let pop = vc.popoverPresentationController {
                        pop.sourceView = self.view
                        pop.sourceRect = CGRect(x: self.view.bounds.midX, y: self.view.bounds.midY, width: 0, height: 0)
                        pop.permittedArrowDirections = []
                    }
                    self.present(vc, animated: true, completion: nil)
                }
            }

        case "submitScore":
            if let score = body["score"] as? Int {
                submitScoreToGameCenter(score: score)
            } else if let scoreStr = body["score"] as? String, let score = Int(scoreStr) {
                submitScoreToGameCenter(score: score)
            }

        case "showLeaderboard":
            showGameCenterLeaderboards()

        case "showAchievements":
            showGameCenterAchievements()

        case "unlockAchievement":
            if let achId = body["achievementId"] as? String {
                unlockGameCenterAchievement(identifier: achId)
            }

        case "requestReview":
            requestAppStoreReview()

        default:
            print("Bridge: unknown action '\(action)'")
        }
    }

    // MARK: - StoreKitManagerDelegate
    func storeKitDidPurchaseProduct(productId: String) {
        let escapedId = productId.replacingOccurrences(of: "'", with: "\\'")
        let js = "if(typeof window.onPurchaseSuccess==='function') window.onPurchaseSuccess('\(escapedId)');"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func storeKitDidFailPurchase(productId: String, error: String) {
        let escapedId = productId.replacingOccurrences(of: "'", with: "\\'")
        let escapedErr = error.replacingOccurrences(of: "'", with: "\\'").replacingOccurrences(of: "\n", with: " ")
        let js = "if(typeof window.onPurchaseFailed==='function') window.onPurchaseFailed('\(escapedId)','\(escapedErr)');"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func storeKitDidRestorePurchases(productIds: [String]) {
        let jsonStr = (try? String(data: JSONSerialization.data(withJSONObject: productIds), encoding: .utf8)) ?? "[]"
        let js = "if(typeof window.onPurchasesRestored==='function') window.onPurchasesRestored(\(jsonStr));"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    func storeKitDidLoadPrices(prices: [String: String]) {
        guard !prices.isEmpty,
              let data = try? JSONSerialization.data(withJSONObject: prices),
              let jsonStr = String(data: data, encoding: .utf8) else { return }
        let js = "if(typeof window.onProductPricesLoaded==='function') window.onProductPricesLoaded(\(jsonStr));"
        DispatchQueue.main.async { [weak self] in
            self?.webView.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    // MARK: - Haptic
    private func triggerHaptic(type: String) {
        switch type {
        case "light":   lightHaptic.impactOccurred()
        case "heavy":   heavyHaptic.impactOccurred()
        case "success": notifHaptic.notificationOccurred(.success)
        default:        mediumHaptic.impactOccurred()
        }
    }

    // MARK: - Local Daily Notifications (24h Cycle at 19:30)
    private func setupLocalNotifications() {
        let notifPref = UserDefaults.standard.object(forKey: "gridoria_notifications_enabled") as? Bool ?? true
        guard notifPref else {
            UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
            return
        }
        let center = UNUserNotificationCenter.current()
        center.requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
            guard granted else { return }
            center.removeAllPendingNotificationRequests()

            let content = UNMutableNotificationContent()
            content.title = "Gridoria 🌲"
            let lang = String((Bundle.main.preferredLocalizations.first ?? "en").prefix(2)).lowercased()
            switch lang {
            case "tr":
                content.body = "🎁 Günlük elmas ve joker hediyen hazır! Hemen gir ve ödülünü topla!"
            case "es":
                content.body = "🎁 ¡Tu regalo diario de diamantes y comodines está listo! ¡Entra y recógelo!"
            case "de":
                content.body = "🎁 Dein tägliches Diamanten- & Booster-Geschenk ist bereit! Jetzt abholen!"
            case "fr":
                content.body = "🎁 Votre cadeau quotidien de gemmes et boosters est prêt ! Récupérez-le vite !"
            case "pt":
                content.body = "🎁 Seu presente diário de gemas e boosters está pronto! Entre e resgate!"
            case "it":
                content.body = "🎁 Il tuo regalo giornaliero di gemme e booster è pronto! Riscattalo subito!"
            case "ru":
                content.body = "🎁 Ваш ежедневный подарок с кристаллами и бустерами ждёт! Заберите сейчас!"
            default:
                content.body = "🎁 Your daily gems & boosters gift is ready! Hop in and claim your reward!"
            }
            content.sound = .default

            var dateComponents = DateComponents()
            dateComponents.hour = 19
            dateComponents.minute = 30

            let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: true)
            let request = UNNotificationRequest(identifier: "gridoria_daily_reminder", content: content, trigger: trigger)
            center.add(request, withCompletionHandler: nil)
        }
    }

    // MARK: - Apple GameKit (Game Center) Integration
    private func authenticateLocalPlayer() {
        let localPlayer = GKLocalPlayer.local
        localPlayer.authenticateHandler = { [weak self] (vc, error) in
            guard let self = self else { return }
            if let vc = vc {
                self.present(vc, animated: true, completion: nil)
            } else if localPlayer.isAuthenticated {
                print("✅ Game Center: Authenticated successfully as \(localPlayer.displayName)")
                if #available(iOS 14.0, *) {
                    GKAccessPoint.shared.location = .topLeading
                    GKAccessPoint.shared.showHighlights = false
                    GKAccessPoint.shared.isActive = false
                }
            } else {
                if let error = error {
                    print("⚠️ Game Center authentication failed: \(error.localizedDescription)")
                }
            }
        }
    }

    private func submitScoreToGameCenter(score: Int) {
        guard GKLocalPlayer.local.isAuthenticated else {
            print("⚠️ Game Center: User not authenticated, cannot submit score")
            return
        }
        let leaderboardIDs = ["gridoria_high_score", "gridoria_leaderboard", "gridoria_global_leaderboard"]
        if #available(iOS 14.0, *) {
            GKLeaderboard.submitScore(score, context: 0, player: GKLocalPlayer.local, leaderboardIDs: leaderboardIDs) { error in
                if let error = error {
                    print("⚠️ Game Center submitScore error: \(error.localizedDescription)")
                } else {
                    print("✅ Game Center: Score \(score) submitted successfully")
                }
            }
        } else {
            let gkScore = GKScore(leaderboardIdentifier: "gridoria_high_score")
            gkScore.value = Int64(score)
            GKScore.report([gkScore]) { error in
                if let error = error {
                    print("⚠️ Game Center legacy submitScore error: \(error.localizedDescription)")
                }
            }
        }
    }

    private func showGameCenterLeaderboards() {
        guard GKLocalPlayer.local.isAuthenticated else {
            authenticateLocalPlayer()
            return
        }
        let gcVC: GKGameCenterViewController
        if #available(iOS 14.0, *) {
            gcVC = GKGameCenterViewController(state: .leaderboards)
        } else {
            gcVC = GKGameCenterViewController()
            gcVC.viewState = .leaderboards
        }
        gcVC.gameCenterDelegate = self
        present(gcVC, animated: true, completion: nil)
    }

    private func showGameCenterAchievements() {
        guard GKLocalPlayer.local.isAuthenticated else {
            authenticateLocalPlayer()
            return
        }
        let gcVC: GKGameCenterViewController
        if #available(iOS 14.0, *) {
            gcVC = GKGameCenterViewController(state: .achievements)
        } else {
            gcVC = GKGameCenterViewController()
            gcVC.viewState = .achievements
        }
        gcVC.gameCenterDelegate = self
        present(gcVC, animated: true, completion: nil)
    }

    private func unlockGameCenterAchievement(identifier: String, percentComplete: Double = 100.0) {
        guard GKLocalPlayer.local.isAuthenticated else { return }
        let achievement = GKAchievement(identifier: identifier)
        achievement.percentComplete = percentComplete
        achievement.showsCompletionBanner = true
        GKAchievement.report([achievement]) { error in
            if let error = error {
                print("⚠️ Game Center achievement report error: \(error.localizedDescription)")
            } else {
                print("✅ Game Center: Achievement \(identifier) reported (\(percentComplete)%)")
            }
        }
    }

    // MARK: - GKGameCenterControllerDelegate
    func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true, completion: nil)
    }

    // MARK: - Native In-App Review (SKStoreReviewController)
    private func requestAppStoreReview() {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }
            if #available(iOS 14.0, *) {
                if let scene = self.view.window?.windowScene {
                    SKStoreReviewController.requestReview(in: scene)
                }
            } else {
                SKStoreReviewController.requestReview()
            }
        }
    }
}
