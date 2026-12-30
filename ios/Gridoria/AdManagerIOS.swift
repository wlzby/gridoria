import UIKit
import AppTrackingTransparency
import AdSupport
import GoogleMobileAds

class AdManagerIOS: NSObject, GADFullScreenContentDelegate {
    static let shared = AdManagerIOS()

    // MARK: - Ad Unit IDs
    let rewardedAdUnitID = "ca-app-pub-7719335438184188/9167104613"
    let peekRewardedAdUnitID = "ca-app-pub-7719335438184188/9167104613"
    let interstitialAdUnitID = "ca-app-pub-7719335438184188/1807489346"

    private var rewardedAd: GADRewardedAd?
    private var interstitialAd: GADInterstitialAd?

    private var isLoadingRewarded = false
    private var isLoadingInterstitial = false
    private var isInitializing = false
    private var isInitialized = false
    private var didBecomeActiveObserver: NSObjectProtocol?
    private var pendingCompletions: [() -> Void] = []

    private var pendingRewardCallback: (() -> Void)?
    private var pendingFailCallback: ((String) -> Void)?

    private override init() {
        super.init()
    }

    // MARK: - ATT Consent + Safe AdMob Initialization (Main Thread)
    func initialize(completion: (() -> Void)? = nil) {
        DispatchQueue.main.async {
            if self.isInitialized {
                completion?()
                return
            }

            if let completion = completion {
                self.pendingCompletions.append(completion)
            }

            guard !self.isInitializing else { return }
            self.isInitializing = true

            if UIApplication.shared.applicationState == .active {
                self.requestATTAndStartAds()
            } else {
                self.waitForActiveAndRequestATT()
            }
        }
    }

    private func waitForActiveAndRequestATT() {
        if let observer = didBecomeActiveObserver {
            NotificationCenter.default.removeObserver(observer)
            didBecomeActiveObserver = nil
        }

        didBecomeActiveObserver = NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            guard let self = self else { return }
            if let observer = self.didBecomeActiveObserver {
                NotificationCenter.default.removeObserver(observer)
                self.didBecomeActiveObserver = nil
            }
            self.requestATTAndStartAds()
        }
    }

    private func requestATTAndStartAds() {
        if #available(iOS 14, *) {
            let status = ATTrackingManager.trackingAuthorizationStatus
            if status == .notDetermined {
                // Short delay ensures the root window is key & visible before presenting the ATT prompt (required on iOS 15+)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.7) { [weak self] in
                    guard let self = self else { return }
                    guard UIApplication.shared.applicationState == .active else {
                        self.waitForActiveAndRequestATT()
                        return
                    }

                    ATTrackingManager.requestTrackingAuthorization { [weak self] newStatus in
                        DispatchQueue.main.async {
                            print("ℹ️ ATT: Authorization status = \(newStatus.rawValue)")
                            self?.startGoogleMobileAds()
                            self?.finishInitialization()
                        }
                    }
                }
                return
            } else {
                print("ℹ️ ATT: Existing authorization status = \(status.rawValue)")
            }
        }

        startGoogleMobileAds()
        finishInitialization()
    }

    private func finishInitialization() {
        isInitializing = false
        isInitialized = true
        let callbacks = pendingCompletions
        pendingCompletions.removeAll()
        callbacks.forEach { $0() }
    }

    private func startGoogleMobileAds() {
        // Defensive guard: Ensure GADApplicationIdentifier exists in bundle before initializing SDK
        guard let appId = Bundle.main.object(forInfoDictionaryKey: "GADApplicationIdentifier") as? String, !appId.isEmpty else {
            print("⚠️ AdMob Warning: GADApplicationIdentifier is missing from Info.plist. Skipping start to guarantee zero-crash launch.")
            return
        }

        GADMobileAds.sharedInstance().start { status in
            print("✅ AdMob: Google Mobile Ads SDK initialized successfully with App ID: \(appId).")
            self.loadRewardedAd()
            self.loadInterstitialAd()
        }
    }

    // MARK: - Rewarded Ads
    func loadRewardedAd() {
        guard !isLoadingRewarded, rewardedAd == nil else { return }
        isLoadingRewarded = true

        let request = GADRequest()
        GADRewardedAd.load(withAdUnitID: rewardedAdUnitID, request: request) { [weak self] ad, error in
            guard let self = self else { return }
            self.isLoadingRewarded = false

            if let error = error {
                print("⚠️ AdMob: Rewarded ad failed to load: \(error.localizedDescription)")
                self.rewardedAd = nil
                return
            }

            self.rewardedAd = ad
            self.rewardedAd?.fullScreenContentDelegate = self
            print("✅ AdMob: Rewarded ad loaded and ready.")
        }
    }

    func showRewardedAd(
        from viewController: UIViewController,
        rewardType: String,
        onReward: @escaping () -> Void,
        onFail: @escaping (String) -> Void
    ) {
        DispatchQueue.main.async {
            guard let ad = self.rewardedAd else {
                print("ℹ️ AdMob: Rewarded ad not ready yet, loading now...")
                self.loadRewardedAd()
                let isTr = (Locale.preferredLanguages.first ?? "en").lowercased().hasPrefix("tr")
                onFail(isTr ? "Reklam yükleniyor, lütfen birkaç saniye sonra tekrar deneyin." : "Ad is loading, please try again in a few seconds.")
                return
            }

            self.pendingRewardCallback = onReward
            self.pendingFailCallback = onFail

            ad.present(fromRootViewController: viewController) {
                print("🎉 AdMob: User earned reward for \(rewardType)")
                self.pendingRewardCallback?()
                self.pendingRewardCallback = nil
            }
        }
    }

    // MARK: - Interstitial Ads
    func loadInterstitialAd() {
        guard !isLoadingInterstitial, interstitialAd == nil else { return }
        isLoadingInterstitial = true

        let request = GADRequest()
        GADInterstitialAd.load(withAdUnitID: interstitialAdUnitID, request: request) { [weak self] ad, error in
            guard let self = self else { return }
            self.isLoadingInterstitial = false

            if let error = error {
                print("⚠️ AdMob: Interstitial ad failed to load: \(error.localizedDescription)")
                self.interstitialAd = nil
                return
            }

            self.interstitialAd = ad
            self.interstitialAd?.fullScreenContentDelegate = self
            print("✅ AdMob: Interstitial ad loaded.")
        }
    }

    func showInterstitialAd(from viewController: UIViewController) {
        DispatchQueue.main.async {
            if let ad = self.interstitialAd {
                ad.present(fromRootViewController: viewController)
            } else {
                print("ℹ️ AdMob: Interstitial ad not ready, requesting load.")
                self.loadInterstitialAd()
            }
        }
    }

    // MARK: - GADFullScreenContentDelegate
    func adDidDismissFullScreenContent(_ ad: GADFullScreenPresentingAd) {
        print("ℹ️ AdMob: Ad dismissed by user.")
        if ad is GADRewardedAd {
            rewardedAd = nil
            loadRewardedAd()
        } else if ad is GADInterstitialAd {
            interstitialAd = nil
            loadInterstitialAd()
        }
    }

    func ad(_ ad: GADFullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        print("❌ AdMob: Ad failed to present: \(error.localizedDescription)")
        if ad is GADRewardedAd {
            pendingFailCallback?(error.localizedDescription)
            pendingFailCallback = nil
            rewardedAd = nil
            loadRewardedAd()
        } else if ad is GADInterstitialAd {
            interstitialAd = nil
            loadInterstitialAd()
        }
    }
}
