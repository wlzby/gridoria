/**
 * Gridoria Multi-Language (i18n) Engine
 * Automatically detects device/OS language and localizes the game seamlessly.
 * Supported languages:
 *  - tr: Türkçe (Turkish)
 *  - en: English (Universal / Default Fallback)
 *  - es: Español (Spanish)
 *  - de: Deutsch (German)
 *  - fr: Français (French)
 *  - pt: Português (Portuguese)
 *  - it: Italiano (Italian)
 *  - ru: Русский (Russian)
 */

(function() {
    const SUPPORTED_LANGS = ['tr', 'en', 'es', 'de', 'fr', 'pt', 'it', 'ru'];

    const TRANSLATIONS = {
        // ── TÜRKÇE (TR) ────────────────────────────────────────────────
        tr: {
            // Ana Menü & Nav
            play: "OYNA",
            continue: "DEVAM ET",
            nav_home: "ANA SAYFA",
            nav_shop: "MAĞAZA",
            nav_themes: "TEMALAR",
            nav_missions: "GÖREVLER",
            nav_leaderboard: "LİDERLİK",
            nav_profile: "PROFİL",
            nav_settings: "AYARLAR",
            daily_tag: "GÜNLÜK",
            daily_reward_title: "Günlük Ödül",
            daily_reward_subtitle: "Her gün giriş yap, elmas ve joker ödüllerini topla!",
            claim_reward: "ÖDÜLÜ AL",
            starter_offer_badge: "ÖZEL FIRSAT • %70 İNDİRİM",
            starter_offer_title: "Başlangıç Paketi",
            starter_offer_subtitle: "Gridoria yolculuğuna güçlü ve avantajlı bir başlangıç yapın.",
            starter_offer_btn_label: "Paketi Al",
            starter_offer_dismiss: "Şimdilik Geç",
            claimed: "ALINDI",
            day: "GÜN",
            next_reward_in: "Sonraki ödül:",
            touch_merge: "DOKUN & BİRLEŞTİR",
            resumed_tile: "KALDIĞINIZ TAŞ",
            highest_block: "EN YÜKSEK BLOK",
            score: "SKOR",
            high_score: "EN YÜKSEK SKOR",
            target: "HEDEF:",
            status_ready: "Hedef sütunu seç ve taşı fırlat",
            status_resumed: "Kaldığınız yerden devam ediliyor!",

            // Jokerler / Güçlendiriciler
            booster_hammer: "UFO Çekim Işını",
            booster_bomb: "Cerrahi Dron Saldırısı",
            booster_swap: "Değiştir",
            booster_undo: "Geri Al",
            powerup_select_tile: "UFO ile çekmek istediğin bloğu seç",
            powerup_select_drone: "Dron ile vurmak istediğin 5 bloğun merkezine dokun",
            shop_booster_ufo_name: "5x UFO Çekim Işını",
            shop_booster_ufo_desc: "İstediğiniz herhangi bir bloğu uzay gemisiyle çekip tahtadan temizler.",
            shop_booster_drone_name: "5x Cerrahi Dron Saldırısı",
            shop_booster_drone_desc: "Seçtiğiniz 5 bloğu cerrahi hava saldırısıyla anında yok eder.",
            shop_mega_bundle_name: "SÜPER JOKER PAKETİ",
            shop_mega_bundle_desc: "3x UFO + 3x Dron + 3x Değiştirici İndirimli Paket",
            powerup_select_swap1: "Yerini değiştirmek istediğin 1. taşı seç",
            powerup_select_swap2: "Yerini değiştirmek istediğin 2. taşı seç",
            cancel: "İptal",

            // Oyun Bitti
            game_over: "OYUN BİTTİ",
            earned_gems: "Kazanılan Elmas:",
            btn_revive: "🛡️ REKLAM İZLE & CANLAN",
            btn_double_gems: "🎁 2X ELMAS KAZAN",
            restart: "YENİDEN BAŞLA",
            main_menu: "ANA MENÜ",

            // Mağaza
            shop_title: "MAĞAZA",
            tab_gems: "Elmaslar",
            tab_boosters: "Güçlendiriciler",
            free_gems: "Ücretsiz 💎",
            watch_ad: "Reklam İzle",
            buy: "Satın Al",
            vip_title: "VIP KULÜBÜ & REKLAMSIZ",
            vip_desc: "Kalıcı Ayrıcalıklı Deneyim",
            vip_f1: "Tüm Geçiş & Banner Reklamları Kalıcı Olarak Kaldırılır",
            vip_f2: "Sınırsız Özel Fotoğraf & Arka Plan Yükleme Hakkı",
            vip_f3: "Anında +1,000 Hediye Elmas Bakiyesi",
            vip_f4: "Profilinizde Özel VIP Altın Rozeti",
            vip_button: "👑 VIP OL",
            restore_purchases: "Satın Alımları Geri Yükle",
            restore_hint: "Daha önce satın aldığınız VIP üyeliğinizi bu cihaza aktarın.",

            // Temalar
            themes_title: "Tema",
            tab_backgrounds: "Arka Planlar",
            tab_colors: "Renkler",
            free: "ÜCRETSİZ",
            custom_photo: "Kendi Fotoğrafın",
            custom_photo_desc: "Galerinizden istediğiniz fotoğrafı seçip arka plan yapabilirsiniz.",
            upload_fee: "Yükleme Ücreti:",
            select_photo: "✨ 500 💎 Ver & Fotoğraf Seç",
            rotate_90: "🔄 Döndür (90°)",
            reset: "↺ Sıfırla",
            apply_photo: "✨ Fotoğrafı Uygula",
            zoom: "🔍 Yakınlaştır:",

            // Görevler
            missions_title: "GÜNLÜK GÖREVLER",
            missions_subtitle: "Görevlerini tamamla, ödülleri kap!",
            level: "SEVİYE",
            mission_completed: "GÖREV TAMAMLANDI!",
            mission_toast_desc: "Ödülünü Görevler menüsünden al.",
            mission_merges: "{count} birleştirme yap",
            mission_tile: "{tile} taşına ulaş",
            mission_score: "{score} skora ulaş",

            // Profil
            profile_title: "OYUNCU PROFİLİ",
            career_stats: "📊 KARİYER İSTATİSTİKLERİ",
            best_tile: "EN YÜKSEK BLOK",
            total_merges: "TOPLAM BİRLEŞTİRME",
            gem_balance: "ELMAS BAKİYESİ",
            achievements_title: "🏅 BAŞARIMLAR VE UNVANLAR",
            edit_profile_title: "✏️ PROFİL DÜZENLEME",
            enter_nickname: "BİR TAKMA AD GİRİN",
            choose_avatar: "BİR AVATAR SEÇİN",
            confirm_profile: "PROFİLİ ONAYLA",
            profile_bonus: "Profilini kaydet, anında +25 💎 hediye kazan.",

            // Liderlik
            leaderboard_title: "LİDERLİK TABLOSU",
            all_time: "🏆 TÜM ZAMANLAR",
            weekly: "🔥 HAFTALIK",
            points: "puan",

            // Ayarlar
            settings_title: "OYUN AYARLARI",
            sound_on: "SES AÇIK",
            sound_off: "SES KAPALI",
            sound_sub: "Oyun Efektleri",
            vibe_on: "TİTREŞİM AÇIK",
            vibe_off: "TİTREŞİM KAPALI",
            vibe_sub: "Dokunsal Haptik",
            reset_progress: "OYUN İLERLEMESİNİ SIFIRLA",
            reset_confirm_title: "Oyun İlerlemesini Sıfırla",
            reset_confirm_desc: "Oyun ilerlemeniz ve tahtanız sıfırlansın mı? (Elmaslarınız korunacaktır)",
            yes_reset: "EVET, SIFIRLA",

            // İpuçları ve Zihin Sözleri
            quotes: [
                "Günde 20 dakika oyna, hafızanı ve zihnini geliştir!",
                "Stratejini kur, büyük sayıları köşelere yerleştir.",
                "Kombo yaptıkça puan çarpanın ve skorun katlanır!",
                "Sıkıştığında UFO veya Dron kullanarak alan aç.",
                "Düzenli oynamak odaklanmayı ve zekayı güçlendirir.",
                "Hedef zirve! Sabırlı ol ve hamlelerini önceden planla."
            ]
        },

        // ── ENGLISH (EN) - UNIVERSAL FALLBACK ─────────────────────────
        en: {
            play: "PLAY",
            continue: "CONTINUE",
            nav_home: "HOME",
            nav_shop: "SHOP",
            nav_themes: "THEMES",
            nav_missions: "MISSIONS",
            nav_leaderboard: "RANKS",
            nav_profile: "PROFILE",
            nav_settings: "SETTINGS",
            daily_tag: "DAILY",
            daily_reward_title: "Daily Reward",
            daily_reward_subtitle: "Log in every day to claim free gems and booster rewards!",
            claim_reward: "CLAIM REWARD",
            starter_offer_badge: "SPECIAL OFFER • 70% OFF",
            starter_offer_title: "Starter Pack",
            starter_offer_subtitle: "Give your Gridoria journey a powerful, winning start.",
            starter_offer_btn_label: "Get Pack",
            starter_offer_dismiss: "Maybe Later",
            claimed: "CLAIMED",
            day: "DAY",
            next_reward_in: "Next reward:",
            touch_merge: "TAP & MERGE",
            resumed_tile: "CURRENT TILE",
            highest_block: "HIGHEST BLOCK",
            score: "SCORE",
            high_score: "HIGH SCORE",
            target: "GOAL:",
            status_ready: "Pick target column and launch tile",
            status_resumed: "Resuming your saved game!",

            booster_hammer: "UFO Tractor Beam",
            booster_bomb: "Surgical Drone Strike",
            booster_swap: "Swap",
            booster_undo: "Undo",
            powerup_select_tile: "Tap any tile for UFO abduction",
            powerup_select_drone: "Tap center tile for surgical drone strike",
            shop_booster_ufo_name: "5x UFO Tractor Beam",
            shop_booster_ufo_desc: "Abduct and eliminate any selected block from the board.",
            shop_booster_drone_name: "5x Drone Strike",
            shop_booster_drone_desc: "Launch an autonomous drone strike to vaporize 5 clustered blocks.",
            shop_mega_bundle_name: "SUPER BOOSTER BUNDLE",
            shop_mega_bundle_desc: "3x UFO + 3x Drone + 3x Swap Value Bundle",
            powerup_select_swap1: "Select the first tile to swap",
            powerup_select_swap2: "Select the second tile to swap",
            cancel: "Cancel",

            game_over: "GAME OVER",
            earned_gems: "Gems Earned:",
            btn_revive: "🛡️ WATCH AD & REVIVE",
            btn_double_gems: "🎁 2X GEMS REWARD",
            restart: "PLAY AGAIN",
            main_menu: "MAIN MENU",

            shop_title: "SHOP",
            tab_gems: "Gems",
            tab_boosters: "Boosters",
            free_gems: "Free 💎",
            watch_ad: "Watch Ad",
            buy: "Buy",
            vip_title: "VIP CLUB & AD-FREE",
            vip_desc: "Permanent Premium Experience",
            vip_f1: "All Interstitial & Banner Ads Permanently Removed",
            vip_f2: "Unlimited Custom Photo Background Uploads",
            vip_f3: "Instant +1,000 Bonus Diamonds Balance",
            vip_f4: "Exclusive VIP Golden Crown Badge on Profile",
            vip_button: "👑 GET VIP",
            restore_purchases: "Restore Purchases",
            restore_hint: "Restore previously purchased VIP membership to this device.",

            themes_title: "Theme",
            tab_backgrounds: "Backgrounds",
            tab_colors: "Colors",
            free: "FREE",
            custom_photo: "Custom Photo",
            custom_photo_desc: "Choose any photo from your gallery and set it as background.",
            upload_fee: "Upload Fee:",
            select_photo: "✨ Pay 500 💎 & Choose Photo",
            rotate_90: "🔄 Rotate (90°)",
            reset: "↺ Reset",
            apply_photo: "✨ Apply Photo",
            zoom: "🔍 Zoom:",

            missions_title: "DAILY MISSIONS",
            missions_subtitle: "Complete quests and claim diamond prizes!",
            level: "LEVEL",
            mission_completed: "MISSION COMPLETED!",
            mission_toast_desc: "Claim your reward in the Missions menu.",
            mission_merges: "Perform {count} merges",
            mission_tile: "Reach tile {tile}",
            mission_score: "Reach score {score}",

            profile_title: "PLAYER PROFILE",
            career_stats: "📊 CAREER STATS",
            best_tile: "HIGHEST TILE",
            total_merges: "TOTAL MERGES",
            gem_balance: "GEM BALANCE",
            achievements_title: "🏅 ACHIEVEMENTS & BADGES",
            edit_profile_title: "✏️ EDIT PROFILE",
            enter_nickname: "ENTER A NICKNAME",
            choose_avatar: "CHOOSE AN AVATAR",
            confirm_profile: "SAVE PROFILE",
            profile_bonus: "Save profile now to get +25 💎 instant reward.",

            leaderboard_title: "LEADERBOARD",
            all_time: "🏆 ALL TIME",
            weekly: "🔥 WEEKLY",
            points: "pts",

            settings_title: "GAME SETTINGS",
            sound_on: "SOUND ON",
            sound_off: "SOUND OFF",
            sound_sub: "Game Audio Effects",
            vibe_on: "VIBRATION ON",
            vibe_off: "VIBRATION OFF",
            vibe_sub: "Haptic Feedback",
            reset_progress: "RESET GAME PROGRESS",
            reset_confirm_title: "Reset Game Progress",
            reset_confirm_desc: "Are you sure you want to reset board & progress? (Gems will be kept)",
            yes_reset: "YES, RESET",

            quotes: [
                "Play 20 minutes a day to sharpen your focus and mind!",
                "Build your strategy: keep higher numbers near the corners.",
                "Keep your combo rolling to multiply your final score!",
                "When crowded, use the UFO or Drone to clear space.",
                "Daily puzzle training stimulates memory and fast thinking.",
                "Aim for the top! Stay calm and plan your shots ahead."
            ]
        },

        // ── ESPAÑOL (ES) ──────────────────────────────────────────────
        es: {
            play: "JUGAR",
            continue: "CONTINUAR",
            nav_home: "INICIO",
            nav_shop: "TIENDA",
            nav_themes: "TEMAS",
            nav_missions: "MISIONES",
            nav_leaderboard: "RÁNKING",
            nav_profile: "PERFIL",
            nav_settings: "AJUSTES",
            daily_tag: "DIARIO",
            daily_reward_title: "Recompensa Diaria",
            daily_reward_subtitle: "¡Inicia sesión todos los días para ganar gemas y potenciadores!",
            claim_reward: "RECLAMAR",
            claimed: "RECLAMADO",
            day: "DÍA",
            next_reward_in: "Próxima recompensa:",
            touch_merge: "TOCA Y COMBINA",
            resumed_tile: "FICHA ACTUAL",
            highest_block: "BLOQUE MÁS ALTO",
            score: "PUNTOS",
            high_score: "RÉCORD",
            target: "OBJETIVO:",
            status_ready: "Elige una columna y dispara la ficha",
            status_resumed: "¡Continuando tu partida guardada!",

            booster_hammer: "Rayo Tractor OVNI",
            booster_bomb: "Ataque Quirúrgico con Dron",
            booster_swap: "Intercambiar",
            booster_undo: "Deshacer",
            powerup_select_tile: "Toca cualquier bloque para abducción OVNI",
            powerup_select_drone: "Toca el bloque central para el ataque con dron",
            shop_booster_ufo_name: "5x Rayo Tractor OVNI",
            shop_booster_ufo_desc: "Abduce y elimina cualquier bloque seleccionado del tablero.",
            shop_booster_drone_name: "5x Ataque con Dron",
            shop_booster_drone_desc: "Lanza un ataque de dron para destruir 5 bloques agrupados.",
            shop_mega_bundle_name: "PAQUETE SÚPER POTENCIADORES",
            shop_mega_bundle_desc: "3x OVNI + 3x Dron + 3x Intercambio Pack Ahorro",
            powerup_select_swap1: "Elige la 1ª ficha para intercambiar",
            powerup_select_swap2: "Elige la 2ª ficha para intercambiar",
            cancel: "Cancelar",

            game_over: "FIN DEL JUEGO",
            earned_gems: "Gemas ganadas:",
            btn_revive: "🛡️ VER ANUNCIO Y REVIVIR",
            btn_double_gems: "🎁 2X GEMAS EXTRA",
            restart: "JUGAR DE NUEVO",
            main_menu: "MENÚ PRINCIPAL",

            shop_title: "TIENDA",
            tab_gems: "Gemas",
            tab_boosters: "Potenciadores",
            free_gems: "Gratis 💎",
            watch_ad: "Ver Anuncio",
            buy: "Comprar",
            vip_title: "CLUB VIP SIN ANUNCIOS",
            vip_desc: "Experiencia Premium Permanente",
            vip_f1: "Sin anuncios intersticiales ni banners para siempre",
            vip_f2: "Fotos de fondo personalizadas ilimitadas",
            vip_f3: "+1.000 Diamantes de regalo al instante",
            vip_f4: "Insignia dorada VIP exclusiva en tu perfil",
            vip_button: "👑 SER VIP",
            restore_purchases: "Restaurar Compras",
            restore_hint: "Restaura tu membresía VIP en este dispositivo.",

            themes_title: "Temas",
            tab_backgrounds: "Fondos",
            tab_colors: "Colores",
            free: "GRATIS",
            custom_photo: "Foto Propia",
            custom_photo_desc: "Elige cualquier foto de tu galería como fondo de pantalla.",
            upload_fee: "Coste de subida:",
            select_photo: "✨ Pagar 500 💎 y Elegir Foto",
            rotate_90: "🔄 Girar (90°)",
            reset: "↺ Reiniciar",
            apply_photo: "✨ Aplicar Foto",
            zoom: "🔍 Zoom:",

            missions_title: "MISIONES DIARIAS",
            missions_subtitle: "¡Completa misiones y consigue diamantes!",
            level: "NIVEL",
            mission_completed: "¡MISIÓN COMPLETADA!",
            mission_toast_desc: "Reclama tu premio en el menú de misiones.",
            mission_merges: "Haz {count} combinaciones",
            mission_tile: "Alcanza la ficha {tile}",
            mission_score: "Alcanza {score} puntos",

            profile_title: "PERFIL DE JUGADOR",
            career_stats: "📊 ESTADÍSTICAS",
            best_tile: "MEJOR FICHA",
            total_merges: "COMBINACIONES TOTALES",
            gem_balance: "SALDO DE GEMAS",
            achievements_title: "🏅 LOGROS E INSIGNIAS",
            edit_profile_title: "✏️ EDITAR PERFIL",
            enter_nickname: "ESCRIBE UN APODO",
            choose_avatar: "ELIGE UN AVATAR",
            confirm_profile: "GUARDAR PERFIL",
            profile_bonus: "Crea tu perfil y gana +25 💎 al instante.",

            leaderboard_title: "CLASIFICACIÓN",
            all_time: "🏆 HISTÓRICO",
            weekly: "🔥 SEMANAL",
            points: "pts",

            settings_title: "AJUSTES",
            sound_on: "SONIDO SÍ",
            sound_off: "SONIDO NO",
            sound_sub: "Efectos del Juego",
            vibe_on: "VIBRACIÓN SÍ",
            vibe_off: "VIBRACIÓN NO",
            vibe_sub: "Respuesta Háptica",
            reset_progress: "REINICIAR PROGRESO",
            reset_confirm_title: "Reiniciar Progreso",
            reset_confirm_desc: "¿Reiniciar tablero y progreso? (Tus gemas se conservarán)",
            yes_reset: "SÍ, REINICIAR",

            quotes: [
                "¡Juega 20 minutos al día para entrenar tu cerebro y agilidad!",
                "Construye tu estrategia: coloca los números altos en las esquinas.",
                "¡Mantén el combo activo para multiplicar tus puntos!",
                "Usa el OVNI o el Dron para despejar espacio cuando lo necesites.",
                "El entrenamiento diario estimula la memoria y la concentración.",
                "¡Objetivo la cima! Mantén la calma y calcula cada disparo."
            ]
        },

        // ── DEUTSCH (DE) ──────────────────────────────────────────────
        de: {
            play: "SPIELEN",
            continue: "WEITER",
            nav_home: "START",
            nav_shop: "SHOP",
            nav_themes: "THEMEN",
            nav_missions: "MISSIONEN",
            nav_leaderboard: "RANGLISTE",
            nav_profile: "PROFIL",
            nav_settings: "OPTIONEN",
            daily_tag: "TÄGLICH",
            daily_reward_title: "Tägliche Belohnung",
            daily_reward_subtitle: "Logge dich täglich ein und sichere dir Edelsteine & Booster!",
            claim_reward: "EINFORDERN",
            claimed: "ERHALTEN",
            day: "TAG",
            next_reward_in: "Nächste Belohnung:",
            touch_merge: "TIPPEN & VERSCHMELZEN",
            resumed_tile: "AKTUELLES FELD",
            highest_block: "HÖCHSTER BLOCK",
            score: "PUNKTE",
            high_score: "REKORD",
            target: "ZIEL:",
            status_ready: "Spalte wählen und Stein abschießen",
            status_resumed: "Spiel wird fortgesetzt!",

            booster_hammer: "UFO-Traktorstrahl",
            booster_bomb: "Drohnenangriff",
            booster_swap: "Tauschen",
            booster_undo: "Rückgängig",
            powerup_select_tile: "Tippe auf einen Block zur UFO-Entführung",
            powerup_select_drone: "Tippe auf den mittleren Block für Drohnenangriff",
            shop_booster_ufo_name: "5x UFO-Traktorstrahl",
            shop_booster_ufo_desc: "Entfernt jeden gewünschten Block per UFO vom Spielfeld.",
            shop_booster_drone_name: "5x Drohnenangriff",
            shop_booster_drone_desc: "Zerstört gezielt 5 Blöcke im Kreuzmuster durch Drohnenschlag.",
            shop_mega_bundle_name: "SUPER-BOOSTER-PAKET",
            shop_mega_bundle_desc: "3x UFO + 3x Drohne + 3x Tausch Sparpaket",
            powerup_select_swap1: "Wähle den 1. Stein zum Tauschen",
            powerup_select_swap2: "Wähle den 2. Stein zum Tauschen",
            cancel: "Abbrechen",

            game_over: "SPIEL VORBEI",
            earned_gems: "Gewonnene Edelsteine:",
            btn_revive: "🛡️ WERBUNG SEHEN & WEITERLEBEN",
            btn_double_gems: "🎁 2X EDELSTEINE BELOHNUNG",
            restart: "NEUSTART",
            main_menu: "HAUPTMENÜ",

            shop_title: "SHOP",
            tab_gems: "Edelsteine",
            tab_boosters: "Booster",
            free_gems: "Gratis 💎",
            watch_ad: "Werbung ansehen",
            buy: "Kaufen",
            vip_title: "VIP CLUB & WERBEFREI",
            vip_desc: "Dauerhaftes Premium-Erlebnis",
            vip_f1: "Alle Banner- & Vollbild-Werbungen dauerhaft entfernt",
            vip_f2: "Unbegrenzte eigene Hintergrund-Fotos hochladen",
            vip_f3: "Sofort +1.000 Bonus-Diamanten gutgeschrieben",
            vip_f4: "Exklusive goldene VIP-Krone im Profil",
            vip_button: "👑 VIP WERDEN",
            restore_purchases: "Käufe Wiederherstellen",
            restore_hint: "Stelle deine VIP-Mitgliedschaft auf diesem Gerät wieder her.",

            themes_title: "Thema",
            tab_backgrounds: "Hintergründe",
            tab_colors: "Farben",
            free: "GRATIS",
            custom_photo: "Eigenes Foto",
            custom_photo_desc: "Wähle ein beliebiges Foto aus deiner Galerie als Hintergrund.",
            upload_fee: "Kosten:",
            select_photo: "✨ 500 💎 zahlen & Foto wählen",
            rotate_90: "🔄 Drehen (90°)",
            reset: "↺ Reset",
            apply_photo: "✨ Foto anwenden",
            zoom: "🔍 Zoom:",

            missions_title: "TÄGLICHE MISSIONEN",
            missions_subtitle: "Erfülle Missionen und gewinne Belohnungen!",
            level: "STUFE",
            mission_completed: "MISSION ERFÜLLT!",
            mission_toast_desc: "Hole dir deine Belohnung im Missionsmenü ab.",
            mission_merges: "{count} Verschmelzungen durchführen",
            mission_tile: "Erreiche Stein {tile}",
            mission_score: "Erreiche {score} Punkte",

            profile_title: "SPIELERPROFIL",
            career_stats: "📊 KARRIERE-STATISTIK",
            best_tile: "BESTER STEIN",
            total_merges: "GESAMTE MERGES",
            gem_balance: "EDELSTEIN-GUTHABEN",
            achievements_title: "🏅 ERFOLGE & ABZEICHEN",
            edit_profile_title: "✏️ PROFIL BEARBEITEN",
            enter_nickname: "SPITZNAME EINGEBEN",
            choose_avatar: "AVATAR WÄHLEN",
            confirm_profile: "PROFIL SPEICHERN",
            profile_bonus: "Profil speichern und sofort +25 💎 erhalten.",

            leaderboard_title: "RANGLISTE",
            all_time: "🏆 EWIGE BESTE",
            weekly: "🔥 WOCHE",
            points: "Pkt",

            settings_title: "EINSTELLUNGEN",
            sound_on: "SOUND AN",
            sound_off: "SOUND AUS",
            sound_sub: "Soundeffekte",
            vibe_on: "VIBRATION AN",
            vibe_off: "VIBRATION AUS",
            vibe_sub: "Haptisches Feedback",
            reset_progress: "FORTSCHRITT ZURÜCKSETZEN",
            reset_confirm_title: "Fortschritt zurücksetzen",
            reset_confirm_desc: "Spielfeld und Punkte wirklich zurücksetzen? (Edelsteine bleiben erhalten)",
            yes_reset: "JA, RESET",

            quotes: [
                "20 Minuten täglich spielen fördert Konzentration und Denkschnelligkeit!",
                "Baue deine Strategie auf: Halte hohe Zahlen an den Rändern.",
                "Halte die Combo am Laufen, um deinen Multiplikator zu steigern!",
                "Nutze UFO oder Drohne, wenn es auf dem Spielfeld eng wird.",
                "Tägliches Puzzeln schärft Gedächtnis und logisches Denken.",
                "Ziel: die Spitze! Bleibe geduldig und plane deine nächsten Züge."
            ]
        },

        // ── FRANÇAIS (FR) ─────────────────────────────────────────────
        fr: {
            play: "JOUER",
            continue: "CONTINUER",
            nav_home: "ACCUEIL",
            nav_shop: "BOUTIQUE",
            nav_themes: "THÈMES",
            nav_missions: "MISSIONS",
            nav_leaderboard: "CLASSEMENT",
            nav_profile: "PROFIL",
            nav_settings: "OPTIONS",
            daily_tag: "JOURNALIER",
            daily_reward_title: "Récompense Quotidienne",
            daily_reward_subtitle: "Connectez-vous chaque jour pour gagner des gemmes gratuites !",
            claim_reward: "RÉCUPÉRER",
            claimed: "RÉCUPÉRÉ",
            day: "JOUR",
            next_reward_in: "Prochaine récompense :",
            touch_merge: "TOUCHER & FUSIONNER",
            resumed_tile: "TUILE ACTUELLE",
            highest_block: "MEILLEUR BLOC",
            score: "SCORE",
            high_score: "MEILLEUR SCORE",
            target: "OBJECTIF :",
            status_ready: "Choisissez une colonne et lancez la tuile",
            status_resumed: "Reprise de votre partie enregistrée !",

            booster_hammer: "Rayon Tracteur OVNI",
            booster_bomb: "Frappe de Drone Chirurgicale",
            booster_swap: "Échanger",
            booster_undo: "Annuler",
            powerup_select_tile: "Touchez un bloc pour l'abduction OVNI",
            powerup_select_drone: "Touchez la tuile centrale pour frappe de drone",
            shop_booster_ufo_name: "5x Rayon Tracteur OVNI",
            shop_booster_ufo_desc: "Enlève n'importe quel bloc sélectionné du plateau.",
            shop_booster_drone_name: "5x Frappe de Drone",
            shop_booster_drone_desc: "Détruit instantanément 5 blocs ciblés avec un drone de combat.",
            shop_mega_bundle_name: "PACK SUPER BOOSTERS",
            shop_mega_bundle_desc: "3x OVNI + 3x Drone + 3x Échange Pack Réduction",
            powerup_select_swap1: "Sélectionnez la 1ère tuile à échanger",
            powerup_select_swap2: "Sélectionnez la 2nde tuile à échanger",
            cancel: "Annuler",

            game_over: "PARTIE TERMINÉE",
            earned_gems: "Gemmes gagnées :",
            btn_revive: "🛡️ REGARDER PUB & REJOUER",
            btn_double_gems: "🎁 DOUBLER LES GEMMES (2X)",
            restart: "REJOUER",
            main_menu: "MENU PRINCIPAL",

            shop_title: "BOUTIQUE",
            tab_gems: "Gemmes",
            tab_boosters: "Boosters",
            free_gems: "Gratuit 💎",
            watch_ad: "Voir Pub",
            buy: "Acheter",
            vip_title: "CLUB VIP SANS PUBLICITÉ",
            vip_desc: "Expérience Premium Permanente",
            vip_f1: "Toutes les publicités interstitielles et bannières supprimées",
            vip_f2: "Téléversement illimité de fonds d'écran photo",
            vip_f3: "+1 000 diamants bonus offerts immédiatement",
            vip_f4: "Badge doré VIP exclusif sur votre profil",
            vip_button: "👑 DEVENIR VIP",
            restore_purchases: "Restaurer les achats",
            restore_hint: "Restaurez votre abonnement VIP sur cet appareil.",

            themes_title: "Thème",
            tab_backgrounds: "Arrière-plans",
            tab_colors: "Couleurs",
            free: "GRATUIT",
            custom_photo: "Photo perso",
            custom_photo_desc: "Choisissez une photo de votre galerie comme fond d'écran.",
            upload_fee: "Frais :",
            select_photo: "✨ Payer 500 💎 & Choisir",
            rotate_90: "🔄 Pivoter (90°)",
            reset: "↺ Réinitialiser",
            apply_photo: "✨ Appliquer la photo",
            zoom: "🔍 Zoom :",

            missions_title: "MISSIONS QUOTIDIENNES",
            missions_subtitle: "Accomplissez des défis et remportez des gemmes !",
            level: "NIVEAU",
            mission_completed: "MISSION RÉUSSIE !",
            mission_toast_desc: "Récupérez votre prix dans le menu des missions.",
            mission_merges: "Effectuer {count} fusions",
            mission_tile: "Atteindre la tuile {tile}",
            mission_score: "Atteindre {score} points",

            profile_title: "PROFIL DU JOUEUR",
            career_stats: "📊 STATISTIQUES",
            best_tile: "MEILLEURE TUILE",
            total_merges: "TOTAL DES FUSIONS",
            gem_balance: "SOLDE DE GEMMES",
            achievements_title: "🏅 SUCCÈS & TITRES",
            edit_profile_title: "✏️ MODIFIER LE PROFIL",
            enter_nickname: "ENTREZ UN PSEUDO",
            choose_avatar: "CHOISISSEZ UN AVATAR",
            confirm_profile: "ENREGISTRER",
            profile_bonus: "Complétez votre profil et gagnez +25 💎 immédiatement.",

            leaderboard_title: "CLASSEMENT",
            all_time: "🏆 TOUT TEMPS",
            weekly: "🔥 SEMAINE",
            points: "pts",

            settings_title: "PARAMÈTRES",
            sound_on: "SON ACTIVÉ",
            sound_off: "SON COUPÉ",
            sound_sub: "Effets sonores",
            vibe_on: "VIBRATION ACTIVÉE",
            vibe_off: "VIBRATION COUPÉE",
            vibe_sub: "Retour Haptique",
            reset_progress: "RÉINITIALISER LA PROGRESSION",
            reset_confirm_title: "Réinitialiser la partie",
            reset_confirm_desc: "Voulez-vous vraiment réinitialiser le plateau ? (Vos gemmes restent conservées)",
            yes_reset: "OUI, RÉINITIALISER",

            quotes: [
                "Jouer 20 minutes par jour stimule la concentration et l'agilité mentale !",
                "Développez votre stratégie : gardez les grands nombres dans les coins.",
                "Enchaînez les combos pour décupler votre score final !",
                "En cas de blocage, utilisez l'OVNI ou le Drone pour faire de la place.",
                "La pratique quotidienne entretient la mémoire et la vivacité d'esprit.",
                "Cap sur le sommet ! Restez serein et anticipez chaque tir."
            ]
        },

        // ── PORTUGUÊS (PT / BR) ───────────────────────────────────────
        pt: {
            play: "JOGAR",
            continue: "CONTINUAR",
            nav_home: "INÍCIO",
            nav_shop: "LOJA",
            nav_themes: "TEMAS",
            nav_missions: "MISSÕES",
            nav_leaderboard: "RANKING",
            nav_profile: "PERFIL",
            nav_settings: "AJUSTES",
            daily_tag: "DIÁRIO",
            daily_reward_title: "Recompensa Diária",
            daily_reward_subtitle: "Faça login todos os dias para resgatar diamantes e boosters!",
            claim_reward: "RESGATAR",
            claimed: "RESGATADO",
            day: "DIA",
            next_reward_in: "Próxima recompensa:",
            touch_merge: "TOQUE & COMBINE",
            resumed_tile: "PEÇA ATUAL",
            highest_block: "MAIOR BLOCO",
            score: "PONTOS",
            high_score: "RECORDE",
            target: "META:",
            status_ready: "Escolha uma coluna e lance a peça",
            status_resumed: "Continuando seu jogo salvo!",

            booster_hammer: "Raio Trator OVNI",
            booster_bomb: "Ataque de Drone Cirúrgico",
            booster_swap: "Trocar",
            booster_undo: "Desfazer",
            powerup_select_tile: "Toque em qualquer bloco para abdução OVNI",
            powerup_select_drone: "Toque no bloco central para o ataque de drone",
            shop_booster_ufo_name: "5x Raio Trator OVNI",
            shop_booster_ufo_desc: "Abduza e remova qualquer bloco desejado do tabuleiro.",
            shop_booster_drone_name: "5x Ataque de Drone",
            shop_booster_drone_desc: "Destrua 5 blocos agrupados com um ataque aéreo de drone.",
            shop_mega_bundle_name: "SUPER PACOTE DE BOOSTERS",
            shop_mega_bundle_desc: "3x OVNI + 3x Drone + 3x Troca Pacote Promocional",
            powerup_select_swap1: "Selecione a 1ª peça para trocar",
            powerup_select_swap2: "Selecione a 2ª peça para trocar",
            cancel: "Cancelar",

            game_over: "FIM DE JOGO",
            earned_gems: "Diamantes ganhos:",
            btn_revive: "🛡️ VER VÍDEO & REVIVER",
            btn_double_gems: "🎁 2X DIAMANTES EM DOBRO",
            restart: "JOGAR NOVAMENTE",
            main_menu: "MENU PRINCIPAL",

            shop_title: "LOJA",
            tab_gems: "Diamantes",
            tab_boosters: "Boosters",
            free_gems: "Grátis 💎",
            watch_ad: "Ver Anúncio",
            buy: "Comprar",
            vip_title: "CLUBE VIP SEM ANÚNCIOS",
            vip_desc: "Experiência Premium Permanente",
            vip_f1: "Todos os anúncios intersticiais e banners removidos",
            vip_f2: "Upload ilimitado de fotos personalizadas de fundo",
            vip_f3: "+1.000 diamantes de bônus instantâneo",
            vip_f4: "Insígnia dourada de VIP no perfil",
            vip_button: "👑 SER VIP",
            restore_purchases: "Restaurar Compras",
            restore_hint: "Restaure suas compras anteriores neste dispositivo.",

            themes_title: "Tema",
            tab_backgrounds: "Planos de Fundo",
            tab_colors: "Cores",
            free: "GRÁTIS",
            custom_photo: "Foto Própria",
            custom_photo_desc: "Escolha uma foto da sua galeria e use como plano de fundo.",
            upload_fee: "Taxa de Envio:",
            select_photo: "✨ Pagar 500 💎 & Escolher",
            rotate_90: "🔄 Girar (90°)",
            reset: "↺ Redefinir",
            apply_photo: "✨ Aplicar Foto",
            zoom: "🔍 Zoom:",

            missions_title: "MISSÕES DIÁRIAS",
            missions_subtitle: "Complete missões e ganhe prêmios em diamantes!",
            level: "NÍVEL",
            mission_completed: "MISSÃO CUMPRIDA!",
            mission_toast_desc: "Resgate seu prêmio no menu de Missões.",
            mission_merges: "Fazer {count} combinações",
            mission_tile: "Alcançar a peça {tile}",
            mission_score: "Alcançar {score} pontos",

            profile_title: "PERFIL DO JOGADOR",
            career_stats: "📊 ESTATÍSTICAS DE CARREIRA",
            best_tile: "MAIOR PEÇA",
            total_merges: "TOTAL DE COMBINAÇÕES",
            gem_balance: "SALDO DE DIAMANTES",
            achievements_title: "🏅 CONQUISTAS E TÍTULOS",
            edit_profile_title: "✏️ EDITAR PERFIL",
            enter_nickname: "DIGITE UM APELIDO",
            choose_avatar: "ESCOLHA UM AVATAR",
            confirm_profile: "SALVAR PERFIL",
            profile_bonus: "Salve seu perfil para ganhar +25 💎 na hora.",

            leaderboard_title: "CLASSIFICAÇÃO",
            all_time: "🏆 GERAL",
            weekly: "🔥 SEMANAL",
            points: "pts",

            settings_title: "CONFIGURAÇÕES",
            sound_on: "SOM ATIVADO",
            sound_off: "SOM DESATIVADO",
            sound_sub: "Efeitos Sonoros",
            vibe_on: "VIBRAÇÃO ATIVADA",
            vibe_off: "VIBRAÇÃO DESATIVADA",
            vibe_sub: "Retorno Tátil",
            reset_progress: "REDEFINIR PROGRESSO",
            reset_confirm_title: "Redefinir Progresso",
            reset_confirm_desc: "Deseja zerar seu tabuleiro e progresso? (Seus diamantes serão mantidos)",
            yes_reset: "SIM, REDEFINIR",

            quotes: [
                "Jogar 20 minutos por dia exercita a mente e a concentração!",
                "Monte sua tática: mantenha os números mais altos nos cantos.",
                "Faça combos seguidos para multiplicar sua pontuação máxima!",
                "Quando apertar, use o OVNI ou o Drone para abrir espaço.",
                "O raciocínio diário melhora o foco e a tomada de decisões.",
                "Rumo ao topo! Fique calmo e calcule bem seus disparos."
            ]
        },

        // ── ITALIANO (IT) ─────────────────────────────────────────────
        it: {
            play: "GIOCA",
            continue: "CONTINUA",
            nav_home: "HOME",
            nav_shop: "NEGOZIO",
            nav_themes: "TEMI",
            nav_missions: "MISSIONI",
            nav_leaderboard: "CLASSIFICA",
            nav_profile: "PROFILO",
            nav_settings: "OPZIONI",
            daily_tag: "GIORNALIERO",
            daily_reward_title: "Premio Giornaliero",
            daily_reward_subtitle: "Accedi ogni giorno per riscattare diamanti e potenziamenti gratuiti!",
            claim_reward: "RISCATTA",
            claimed: "RISCATTATO",
            day: "GIORNO",
            next_reward_in: "Prossimo premio:",
            touch_merge: "TOCCA & UNISCI",
            resumed_tile: "BLOCCO ATTUALE",
            highest_block: "BLOCCO PIÙ ALTO",
            score: "PUNTI",
            high_score: "RECORD",
            target: "OBIETTIVO:",
            status_ready: "Scegli una colonna e lancia il blocco",
            status_resumed: "Ripresa della tua partita salvata!",

            booster_hammer: "Raggio Traente UFO",
            booster_bomb: "Attacco Drone Chirurgico",
            booster_swap: "Scambia",
            booster_undo: "Annulla",
            powerup_select_tile: "Tocca un blocco per l'abduzione UFO",
            powerup_select_drone: "Tocca il blocco centrale per l'attacco dei droni",
            shop_booster_ufo_name: "5x Raggio Traente UFO",
            shop_booster_ufo_desc: "Rimuovi qualsiasi blocco dal tabellone tramite astronave UFO.",
            shop_booster_drone_name: "5x Attacco Drone",
            shop_booster_drone_desc: "Polverizza 5 blocchi vicini con un attacco aereo di precisione.",
            shop_mega_bundle_name: "PACCHETTO SUPER BOOSTER",
            shop_mega_bundle_desc: "3x UFO + 3x Drone + 3x Scambia Pacchetto Risparmio",
            powerup_select_swap1: "Scegli il 1° blocco da scambiare",
            powerup_select_swap2: "Scegli il 2° blocco da scambiare",
            cancel: "Annulla",

            game_over: "PARTITA FINITA",
            earned_gems: "Diamanti vinti:",
            btn_revive: "🛡️ GUARDA SPOT & RIVIVI",
            btn_double_gems: "🎁 RADDOPPIA DIAMANTI (2X)",
            restart: "GIOCA ANCORA",
            main_menu: "MENU PRINCIPALE",

            shop_title: "NEGOZIO",
            tab_gems: "Diamanti",
            tab_boosters: "Potenziamenti",
            free_gems: "Gratis 💎",
            watch_ad: "Guarda Spot",
            buy: "Acquista",
            vip_title: "CLUB VIP SENZA PUBBLICITÀ",
            vip_desc: "Esperienza Premium Permanente",
            vip_f1: "Tutti gli annunci banner e a schermo intero rimossi",
            vip_f2: "Caricamento illimitato di foto personalizzate di sfondo",
            vip_f3: "+1.000 diamanti bonus accreditati subito",
            vip_f4: "Stemma corona d'oro VIP esclusivo nel profilo",
            vip_button: "👑 DIVENTA VIP",
            restore_purchases: "Ripristina acquisti",
            restore_hint: "Ripristina il tuo abbonamento VIP su questo dispositivo.",

            themes_title: "Tema",
            tab_backgrounds: "Sfondi",
            tab_colors: "Colori",
            free: "GRATIS",
            custom_photo: "Foto Personale",
            custom_photo_desc: "Scegli una foto dalla tua galleria come sfondo di gioco.",
            upload_fee: "Costo:",
            select_photo: "✨ Paga 500 💎 e Scegli",
            rotate_90: "🔄 Ruota (90°)",
            reset: "↺ Reset",
            apply_photo: "✨ Applica Foto",
            zoom: "🔍 Zoom:",

            missions_title: "MISSIONI GIORNALIERE",
            missions_subtitle: "Completa gli obiettivi e ricevi diamanti!",
            level: "LIVELLO",
            mission_completed: "MISSIONE COMPLETATA!",
            mission_toast_desc: "Ritira il tuo premio nel menu Missioni.",
            mission_merges: "Esegui {count} unioni",
            mission_tile: "Raggiungi il blocco {tile}",
            mission_score: "Raggiungi {score} punti",

            profile_title: "PROFILO GIOCATORE",
            career_stats: "📊 STATISTICHE DI CARRIERA",
            best_tile: "MIGLIOR BLOCCO",
            total_merges: "UNIONI TOTALI",
            gem_balance: "SALDO DIAMANTI",
            achievements_title: "🏅 OBIETTIVI & TITOLI",
            edit_profile_title: "✏️ MODIFICA PROFILO",
            enter_nickname: "INSERISCI UN NICKNAME",
            choose_avatar: "SCEGLI UN AVATAR",
            confirm_profile: "SALVA PROFILO",
            profile_bonus: "Salva il profilo per ricevere subito +25 💎.",

            leaderboard_title: "CLASSIFICA",
            all_time: "🏆 DI SEMPRE",
            weekly: "🔥 SETTIMANA",
            points: "pt",

            settings_title: "IMPOSTAZIONI",
            sound_on: "AUDIO ON",
            sound_off: "AUDIO OFF",
            sound_sub: "Effetti Sonori",
            vibe_on: "VIBRAZIONE ON",
            vibe_off: "VIBRAZIONE OFF",
            vibe_sub: "Feedback Aptico",
            reset_progress: "AZZERA PROGRESSI",
            reset_confirm_title: "Azzera Progressi",
            reset_confirm_desc: "Vuoi davvero azzerare tabellone e progressi? (I diamanti saranno conservati)",
            yes_reset: "SÌ, AZZERA",

            quotes: [
                "Giocare 20 minuti al giorno allena concentrazione e memoria!",
                "Pianifica la strategia: posiziona i numeri più grandi negli angoli.",
                "Mantieni attiva la combo per moltiplicare il punteggio!",
                "Quando lo spazio scarseggia, usa l'UFO o il Drone.",
                "L'allenamento quotidiano mantiene la mente agile e reattiva.",
                "Traguardo in vetta! Mantieni la calma e anticipa le tue mosse."
            ]
        },

        // ── РУССКИЙ (RU) ──────────────────────────────────────────────
        ru: {
            play: "ИГРАТЬ",
            continue: "ПРОДОЛЖИТЬ",
            nav_home: "ГЛАВНАЯ",
            nav_shop: "МАГАЗИН",
            nav_themes: "ТЕМЫ",
            nav_missions: "ЗАДАНИЯ",
            nav_leaderboard: "РЕЙТИНГ",
            nav_profile: "ПРОФИЛЬ",
            nav_settings: "НАСТРОЙКИ",
            daily_tag: "ЕЖЕДНЕВНО",
            daily_reward_title: "Ежедневная Награда",
            daily_reward_subtitle: "Заходите каждый день и получайте кристаллы и бонусы!",
            claim_reward: "ЗАБРАТЬ",
            claimed: "ПОЛУЧЕНО",
            day: "ДЕНЬ",
            next_reward_in: "Следующая награда:",
            touch_merge: "НАЖМИ И ОБЪЕДИНЯЙ",
            resumed_tile: "ТЕКУЩИЙ БЛОК",
            highest_block: "ЛУЧШИЙ БЛОК",
            score: "СЧЁТ",
            high_score: "РЕКОРД",
            target: "ЦЕЛЬ:",
            status_ready: "Выберите колонку и запустите блок",
            status_resumed: "Продолжаем сохранённую игру!",

            booster_hammer: "Луч НЛО",
            booster_bomb: "Удар Дронов",
            booster_swap: "Поменять",
            booster_undo: "Отмена",
            powerup_select_tile: "Нажмите на блок для похищения лучом НЛО",
            powerup_select_drone: "Нажмите в центр для удара дронов",
            shop_booster_ufo_name: "5x Луч НЛО",
            shop_booster_ufo_desc: "Похищает и убирает любой выбранный блок с игрового поля.",
            shop_booster_drone_name: "5x Удар Дронов",
            shop_booster_drone_desc: "Уничтожает 5 соседних блоков точечным авиаударом дронов.",
            shop_mega_bundle_name: "СУПЕР НАБОР БУСТЕРОВ",
            shop_mega_bundle_desc: "3x НЛО + 3x Дрон + 3x Замена Выгодный Набор",
            powerup_select_swap1: "Выберите 1-й блок для обмена",
            powerup_select_swap2: "Выберите 2-й блок для обмена",
            cancel: "Отмена",

            game_over: "ИГРА ОКОНЧЕНА",
            earned_gems: "Получено кристаллов:",
            btn_revive: "🛡️ СМОТРЕТЬ РЕКЛАМУ И ОЖИТЬ",
            btn_double_gems: "🎁 УДВОИТЬ КРИСТАЛЛЫ (2X)",
            restart: "ИГРАТЬ СНОВА",
            main_menu: "ГЛАВНОЕ МЕНЮ",

            shop_title: "МАГАЗИН",
            tab_gems: "Кристаллы",
            tab_boosters: "Усилители",
            free_gems: "Бесплатно 💎",
            watch_ad: "Смотреть рекламу",
            buy: "Купить",
            vip_title: "VIP КЛУБ БЕЗ РЕКЛАМЫ",
            vip_desc: "Постоянный Премиум Доступ",
            vip_f1: "Вся баннерная и межстраничная реклама отключена",
            vip_f2: "Неограниченная загрузка своих фото на фон",
            vip_f3: "+1 000 бонусных кристаллов на счёт сразу",
            vip_f4: "Золотой значок VIP-короны в профиле",
            vip_button: "👑 СТАТЬ VIP",
            restore_purchases: "Восстановить покупки",
            restore_hint: "Восстановите ранее купленный VIP на этом устройстве.",

            themes_title: "Тема",
            tab_backgrounds: "Фоны",
            tab_colors: "Цвета",
            free: "БЕСПЛАТНО",
            custom_photo: "Своё фото",
            custom_photo_desc: "Выберите любое фото из галереи в качестве фона.",
            upload_fee: "Стоимость:",
            select_photo: "✨ Отдать 500 💎 и Выбрать",
            rotate_90: "🔄 Поворот (90°)",
            reset: "↺ Сброс",
            apply_photo: "✨ Применить фото",
            zoom: "🔍 Масштаб:",

            missions_title: "ЕЖЕДНЕВНЫЕ ЗАДАНИЯ",
            missions_subtitle: "Выполняйте задания и забирайте награды!",
            level: "УРОВЕНЬ",
            mission_completed: "ЗАДАНИЕ ВЫПОЛНЕНО!",
            mission_toast_desc: "Заберите награду в меню заданий.",
            mission_merges: "Сделать {count} слияний",
            mission_tile: "Достичь блока {tile}",
            mission_score: "Набрать {score} очков",

            profile_title: "ПРОФИЛЬ ИГРОКА",
            career_stats: "📊 СТАТИСТИКА КАРЬЕРЫ",
            best_tile: "ЛУЧШИЙ БЛОК",
            total_merges: "ВСЕГО СЛИЯНИЙ",
            gem_balance: "БАЛАНС КРИСТАЛЛОВ",
            achievements_title: "🏅 ДОСТИЖЕНИЯ И ТИТУЛЫ",
            edit_profile_title: "✏️ РЕДАКТИРОВАНИЕ ПРОФИЛЯ",
            enter_nickname: "ВВЕДИТЕ НИКНЕЙМ",
            choose_avatar: "ВЫБЕРИТЕ АВАТАР",
            confirm_profile: "СОХРАНИТЬ",
            profile_bonus: "Сохраните профиль и получите +25 💎 сразу.",

            leaderboard_title: "ТАБЛИЦА ЛИДЕРОВ",
            all_time: "🏆 ЗА ВСЁ ВРЕМЯ",
            weekly: "🔥 ЗА НЕДЕЛЮ",
            points: "очк.",

            settings_title: "НАСТРОЙКИ",
            sound_on: "ЗВУК ВКЛ",
            sound_off: "ЗВУК ВЫКЛ",
            sound_sub: "Звуковые эффекты",
            vibe_on: "ВИБРАЦИЯ ВКЛ",
            vibe_off: "ВИБРАЦИЯ ВЫКЛ",
            vibe_sub: "Тактильный отклик",
            reset_progress: "СБРОСИТЬ ПРОГРЕСС",
            reset_confirm_title: "Сброс прогресса",
            reset_confirm_desc: "Сбросить игровое поле и прогресс? (Кристаллы сохранятся)",
            yes_reset: "ДА, СБРОСИТЬ",

            quotes: [
                "20 минут игры в день развивают концентрацию и память!",
                "Продумывайте стратегию: держите крупные числа по краям.",
                "Поддерживайте комбо, чтобы многократно увеличить итоговый счёт!",
                "Если на поле тесно, используйте НЛО или Дрон.",
                "Ежедневная тренировка держит ум в тонусе.",
                "Цель — вершина! Сохраняйте спокойствие и планируйте выстрелы."
            ]
        }
    };

    const EXTRA_TRANSLATIONS = {
        tr: {
            gems: "Elmas", ufo_label: "UFO", drone_label: "Dron",
            shop_specials_title: "ÖZEL FIRSATLAR & HEDİYELER", shop_free_badge: "ÜCRETSİZ",
            shop_free_gems_title: "ÜCRETSİZ ELMAS HEDİYESİ",
            shop_free_gems_desc: "Kısa bir reklam izle ve anında +10 💎 Elmas kazan!",
            shop_watch_earn: "🎬 İZLE & KAZAN",
            starter_discount_badge: "%70 İNDİRİM",
            starter_full_title: "BAŞLANGIÇ HOŞ GELDİN PAKETİ",
            starter_item_gems: "💎 500 Elmas", starter_item_ufo: "🛸 3x UFO", starter_item_drone: "3x Dron",
            shop_gems_section: "ELMAS PAKETLERİ",
            shop_pack_100: "Avuç Dolusu Elmas", shop_pack_500: "Elmas Kesesi",
            shop_pack_1200: "Elmas Sandığı", shop_pack_3000: "Elmas Hazinesi",
            ribbon_popular: "POPÜLER", ribbon_bestseller: "EN ÇOK SATAN",
            ribbon_bestvalue: "EN İYİ DEĞER", ribbon_save: "%30 TASARRUF",
            bonus_20: "+%20 EKSTRA BONUS", bonus_50: "+%50 EKSTRA BONUS", bonus_100: "+%100 EKSTRA BONUS",
            shop_boosters_section: "GÜÇLENDİRİCİ (JOKER) MAĞAZASI",
            shop_booster_swap_name: "5x Taş Değiştirici",
            shop_booster_swap_desc: "Mevcut fırlatma taşını bir sonraki taşla anında değiştirir.",
            peek_title: "Önizleme",
            peek_subtitle: "Bir sonraki blok için 10 dakika boyunca önizleme açabilirsiniz.",
            peek_or: "VEYA", peek_ad_btn: "İzle",
            profile_rank_master: "🏆 Ustalaşmış Oyuncu", profile_level_badge: "21. Düzey Seviye",
            ach_first_merge: "İlk Birleşme", ach_first_merge_desc: "İlk blok birleştirmesini tamamla",
            ach_2048: "2048 Şampiyonu", ach_2048_desc: "2048 bloğuna ulaşmayı başar",
            ach_4096: "4096 Efsanesi", ach_4096_desc: "4096 bloğuna ulaş ve ejderha unvanını al",
            ach_completed: "TAMAMLANDI", btn_themes: "🎨 TEMALAR", btn_go_shop: "💎 MAĞAZAYA GİT",
            edit_profile_bonus_title: "Profilini Oluştur & Kazan!",
            edit_profile_bonus_sub: "Profilini kaydet, anında +25 💎 hediye kazan.",
            edit_profile_input_ph: "Buraya yazın...",
            edit_profile_choose_avatar_photo: "BİR AVATAR VEYA FOTOĞRAF SEÇİN",
            edit_profile_save_bonus: "PROFİLİ ONAYLA (+25 💎)",
            edit_profile_disclaimer: "*Takma adınızı ve avatarınızı dilediğiniz zaman değiştirebilirsiniz.*",
            lb_you: "(Sen)", lb_weekly_leaders: "🔥 HAFTALIK LİDERLER", lb_block_suffix: "Blok",
            settings_tab_themes: "🪵 ARKA PLAN TEMALARI", settings_tab_colors: "🎨 RENK PALETLERİ",
            settings_rate_title: "Bizi Değerlendir", settings_rate_sub: "Mağazada 5 yıldız ver & destek ol",
            settings_ach_title: "Başarımlar", settings_ach_sub: "Oyuncu XP ve rozetlerini gör",
            settings_update_title: "Güncellemeleri Kontrol Et", settings_update_sub: "En son sürüm ve yenilikleri al",
            unlocked: "AÇILDI ✓", unlocked_badge: "✓ AÇIK",
            change_label: "DEĞİŞTİR", choose_photo_vip: "FOTO SEÇ 👑",
            buy_theme_title: "Temayı Satın Al",
            buy_theme_desc: "\"{name}\" temasını {cost} 💎 karşılığında satın almak ve hemen uygulamak istiyor musunuz?\n(Mevcut Elmasınız: {gems} 💎)",
            buy_custom_theme_title: "Özel Tema Kilidini Aç",
            buy_custom_theme_desc: "Kendi fotoğrafınızı arka plan yapma temasını {cost} 💎 karşılığında açmak istiyor musunuz?\n(Mevcut Elmasınız: {gems} 💎)",
            buy_palette_title: "Renk Paletini Satın Al",
            buy_palette_desc: "\"{name}\" renk paletini {cost} 💎 karşılığında satın almak ve hemen uygulamak istiyor musunuz?\n(Mevcut Elmasınız: {gems} 💎)",
            buy_250_btn: "💎 250 SATIN AL", cancel_btn: "VAZGEÇ",
            custom_bg_vip_desc: "👑 VIP Üyeliğiniz Aktif! Fotoğrafınızı istediğiniz kadar ücretsiz ve sınırsız değiştirebilirsiniz.",
            custom_bg_vip_label: "VIP Ayrıcalığı:", custom_bg_vip_val: "👑 Sınırsız Ücretsiz",
            custom_bg_vip_btn: "✨ Fotoğraf Seç (Ücretsiz)",
            custom_bg_paid_desc: "Galerinizden yeni fotoğraf yüklemek veya değiştirmek için 500 Elmas gereklidir. (VIP Üyeler sınırsız yükler).",
            custom_bg_fee_val: "💎 500 Elmas",
            crop_title_bg: "✂️ Arka Plan Fotoğrafını Ayarla", crop_title_avatar: "✂️ Profil Çemberini Ayarla",
            crop_apply_bg: "✨ Arka Plan Temasını Uygula", crop_apply_avatar: "✨ Profil Resmini Kaydet",
            bg_forest: "Kraliyet Ormanı 🌲", bg_royal_sky: "Gökyüzü Adası ☁️", bg_royal_sunset: "Altın Kanyon 🌅", bg_royal_aurora: "Kristal Buzul ❄️", bg_obsidian: "Gece Siyahı ✨", bg_walnut: "Ceviz Ahşap 🪵",
            bg_wood: "Klasik Ahşap 🪵", bg_aurora: "Kutup Işıkları", bg_nebula: "Kozmik Nebula",
            bg_oak: "Meşe Ahşap", bg_cherry: "Kiraz Ahşap", bg_ebony: "Abanoz Ahşap",
            bg_clouds: "Altın Gökyüzü", bg_earth: "Dünya & Uzay", bg_ocean: "Turkuaz Deniz",
            bg_puppy: "Sevimli Köpekler", bg_cat: "Kara Kedi", bg_lake: "Gece Gölü", bg_cyber: "Siber Yarış",
            pal_default: "VARSAYILAN", pal_fluffy: "FLUFFY (9 TÜYLÜ RENK) 🧸", pal_ebonygold: "SİYAH & ALTIN 👑",
            pal_inverted: "TERS RENKLER 🔄", pal_vivid: "CANLI NEON ⚡", pal_crystal: "KRİSTAL BUZ 🧊",
            pal_lava: "VOLKANİK ATEŞ 🔥", pal_galaxy: "KOZMİK GALAKSİ 🌌", pal_red: "KIRMIZI AŞK ❤️",
            pal_emerald: "ZÜMRÜT ORMAN 🌲", pal_sapphire: "SAFİR & OKYANUS 🌊",
            pal_vaporwave: "SİBERPUNK NEON 🎆", pal_relaxing: "RAHATLATICI 🍃",
            toast_not_enough_gems_title: "YETERSİZ ELMAS", toast_info_title: "BİLGİ",
            toast_warn_title: "UYARI", toast_wait_title: "BEKLEYİN",
            toast_not_enough_gems_booster: "Yetersiz Elmas! Bu joker için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_refresh: "Yetersiz Elmas! Yenilemek için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_undo: "Yetersiz Elmas! Geri almak için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_swap: "Yetersiz Elmas! Değiştirmek için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_pack: "Yetersiz Elmas! Bu joker paketi için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_feature: "Yetersiz Elmas! Bu özellik için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_theme: "Yetersiz Elmas! Bu tema için {cost} 💎 gerekiyor.",
            toast_not_enough_gems_palette: "Yetersiz Elmas! Bu renk paleti için {cost} 💎 gerekiyor.",
            toast_no_undo_move: "Geri alınacak önceki hamle bulunmuyor!",
            toast_starting_purchase: "{store} ile satın alma başlatılıyor...",
            toast_restoring: "Satın alımlarınız {store} üzerinden kontrol ediliyor...",
            toast_restore_title: "GERİ YÜKLEME",
            toast_restored_dev: "Satın alımlarınız kontrol edildi ve güncellendi! 👑",
            toast_restored_done_title: "GERİ YÜKLENDİ",
            toast_gems_added: "+{amount} 💎 Elmas Hesabınıza Eklenmiştir!",
            toast_congrats_title: "TEBRİKLER",
            toast_starter_granted: "Başlangıç Paketi Tanımlandı! (+500 💎, 3x UFO, 3x Dron)",
            toast_pack_claimed_title: "PAKET ALINDI",
            toast_vip_activated: "VIP Üyelik Aktif Edildi! Reklamsız Deneyim & +1,000 💎!",
            toast_vip_member_title: "VIP ÜYE",
            toast_purchase_ok: "Satın alma başarıyla tamamlandı!",
            toast_purchase_fail: "Satın alma tamamlanamadı veya iptal edildi.",
            toast_vip_restored: "VIP & Reklamsız üyeliğiniz başarıyla geri yüklendi!",
            toast_nothing_to_restore: "Geri yüklenecek aktif bir satın alım bulunamadı.",
            toast_booster_pack_mega: "Süper Joker Paketi Eklendi! (3x UFO, 3x Dron, 3x Değiştirici)",
            toast_pack_won_title: "PAKET KAZANILDI",
            toast_booster_added: "{count}x {name} Envanterinize Eklendi!",
            toast_booster_added_title: "JOKER EKLENDİ",
            toast_reset_done: "Oyun sıfırlandı! Elmaslarınız korundu 💎",
            toast_reset_title: "SIFIRLANDI",
            toast_theme_unlocked: "Tebrikler! {name} Teması Açıldı!",
            toast_custom_theme_unlocked: "Özel Fotoğraf Teması 250 💎 Karşılığında Açıldı!",
            toast_theme_unlocked_title: "TEMA AÇILDI",
            toast_palette_unlocked: "Tebrikler! {name} Renk Paleti Açıldı!",
            toast_palette_unlocked_title: "PALET AÇILDI",
            toast_peek_unlocked: "10 Dakika Sıradaki Taş Görünürlüğü Açıldı! 🔮",
            toast_peek_free_unlocked: "10 Dakika Sıradaki Taş Görünürlüğü ÜCRETSİZ Açıldı! 📺",
            toast_feature_unlocked: "ÖZELLİK AÇILDI", toast_ad_reward: "REKLAM ÖDÜLÜ",
            toast_ad_failed: "⚠️ Reklam yüklenemedi, lütfen tekrar deneyin.",
            toast_daily_already: "Bugünkü ödülünüzü zaten aldınız! 🎁",
            toast_daily_claimed: "Günlük Ödül Alındı! +{gems} 💎",
            toast_daily_ufo: "Günlük Ödül! +{gems}💎 ve 1x 🛸 UFO!",
            toast_daily_drone: "Günlük Ödül! +{gems}💎 ve 1x 🎯 Dron!",
            toast_daily_mega: "EFSANEVİ ÖDÜL! +{gems}💎 +1x🛸 +1x🎯 Dron",
            daily_already_btn: "ZATEN ALINDI ✔",
            daily_claimed_sub: "Bugünün ödülünü aldın! Sonraki ödül için sayacı takip et.",
            daily_keep_streak_sub: "Serini korumak için her gün giriş yap ve ödülünü al!",
            daily_day_n: "Gün {n}", daily_day_7: "Gün 7+ SÜPER PAKET",
            status_target_col: "Sütun {col} hedeflendi",
            status_ready_next: "Yeni hamle için bir sütuna dokun",
            status_custom_bg_applied: "✨ Özel Fotoğraf Arka Planınız Başarıyla Uygulandı!",
            status_profile_bonus_gem: "🎁 +25 💎 Profil Hediye Elması Hesabınıza Eklendi!",
            status_profile_updated: "✏️ Profil Bilgileriniz Başarıyla Güncellendi!",
            status_avatar_saved: "📸 Profil Fotoğrafınız Çerçeveye Göre Kaydedildi!",
            status_revived: "🛡️ Reklam izlendi! Canlandınız ve alt sıralar temizlendi.",
            status_2x_gems: "🎁 +{amount} 💎 2X Elmas Hesabınıza Eklendi!",
            status_free_gems: "🎁 +{amount} 💎 Ücretsiz Elmas Hesabınıza Eklendi!",
            btn_2x_gems_dynamic: "🎁 2X ELMAS KAZAN (+{amount} 💎)",
            btn_2x_gems_done: "✅ +{amount} 💎 2X Elmas Alındı!",
            player_prefix: "Oyuncu_", guest_prefix: "Misafir_",
            mission_claimed_btn: "ALINDI", mission_level_label: "SEVİYE {level}",
            mission_done_toast: "{label} Tamamlandı! (+{reward} 💎 Ödül Hazır)",
            mission_done_ready_status: "🎯 Görev Hazır: +{reward} Elmas!",
            mission_claimed_toast: "{label} Ödülü Alındı! (+{reward} 💎)",
            mission_claimed_status: "Görev tamamlandı! +{reward} Elmas 💎",
            reward_claimed_title: "ÖDÜL ALINDI"
        },
        en: {
            gems: "Gems", ufo_label: "UFO", drone_label: "Drone",
            shop_specials_title: "SPECIAL OFFERS & GIFTS", shop_free_badge: "FREE",
            shop_free_gems_title: "FREE GEMS GIFT",
            shop_free_gems_desc: "Watch a short ad and get +10 💎 Gems instantly!",
            shop_watch_earn: "🎬 WATCH & EARN",
            starter_discount_badge: "70% OFF",
            starter_full_title: "STARTER WELCOME PACK",
            starter_item_gems: "💎 500 Gems", starter_item_ufo: "🛸 3x UFO", starter_item_drone: "3x Drone",
            shop_gems_section: "GEM PACKS",
            shop_pack_100: "Handful of Gems", shop_pack_500: "Gem Pouch",
            shop_pack_1200: "Gem Chest", shop_pack_3000: "Gem Vault",
            ribbon_popular: "POPULAR", ribbon_bestseller: "BEST SELLER",
            ribbon_bestvalue: "BEST VALUE", ribbon_save: "SAVE 30%",
            bonus_20: "+20% EXTRA BONUS", bonus_50: "+50% EXTRA BONUS", bonus_100: "+100% EXTRA BONUS",
            shop_boosters_section: "BOOSTER SHOP",
            shop_booster_swap_name: "5x Tile Swap",
            shop_booster_swap_desc: "Swap your active shooter tile with the next upcoming tile.",
            peek_title: "Tile Preview",
            peek_subtitle: "Unlock next-tile visibility for 10 minutes.",
            peek_or: "OR", peek_ad_btn: "Unlock",
            profile_rank_master: "🏆 Master Strategist", profile_level_badge: "Level 21",
            ach_first_merge: "First Merge", ach_first_merge_desc: "Complete your first block merge",
            ach_2048: "2048 Champion", ach_2048_desc: "Reach the 2048 block",
            ach_4096: "4096 Legend", ach_4096_desc: "Reach 4096 and claim the Dragon title",
            ach_completed: "COMPLETED", btn_themes: "🎨 THEMES", btn_go_shop: "💎 VISIT SHOP",
            edit_profile_bonus_title: "Create Profile & Earn!",
            edit_profile_bonus_sub: "Save your profile now to claim +25 💎 bonus.",
            edit_profile_input_ph: "Type nickname...",
            edit_profile_choose_avatar_photo: "CHOOSE AN AVATAR OR PHOTO",
            edit_profile_save_bonus: "SAVE PROFILE (+25 💎)",
            edit_profile_disclaimer: "*You can change your nickname and avatar anytime.*",
            lb_you: "(You)", lb_weekly_leaders: "🔥 WEEKLY LEADERS", lb_block_suffix: "Block",
            settings_tab_themes: "🪵 BACKGROUND THEMES", settings_tab_colors: "🎨 COLOR PALETTES",
            settings_rate_title: "Rate Us", settings_rate_sub: "Support Gridoria with 5 stars on the Store",
            settings_ach_title: "Achievements", settings_ach_sub: "View player XP & unlocked badges",
            settings_update_title: "Check for Updates", settings_update_sub: "Get the latest features & updates",
            unlocked: "UNLOCKED ✓", unlocked_badge: "✓ OPEN",
            change_label: "CHANGE", choose_photo_vip: "PHOTO 👑",
            buy_theme_title: "Unlock Theme",
            buy_theme_desc: "Unlock and apply \"{name}\" theme for {cost} 💎?\n(Your Balance: {gems} 💎)",
            buy_custom_theme_title: "Unlock Custom Theme",
            buy_custom_theme_desc: "Unlock Custom Photo Background for {cost} 💎?\n(Your Balance: {gems} 💎)",
            buy_palette_title: "Unlock Color Palette",
            buy_palette_desc: "Unlock and apply \"{name}\" palette for {cost} 💎?\n(Your Balance: {gems} 💎)",
            buy_250_btn: "💎 UNLOCK FOR 250", cancel_btn: "CANCEL",
            custom_bg_vip_desc: "👑 VIP Active! Upload and change custom photo backgrounds unlimited times for free.",
            custom_bg_vip_label: "VIP Perk:", custom_bg_vip_val: "👑 Unlimited Free",
            custom_bg_vip_btn: "✨ Choose Photo (Free)",
            custom_bg_paid_desc: "Uploading or changing a custom gallery photo costs 500 Gems. (Free & unlimited for VIP members).",
            custom_bg_fee_val: "💎 500 Gems",
            crop_title_bg: "✂️ Adjust Background Photo", crop_title_avatar: "✂️ Adjust Profile Avatar",
            crop_apply_bg: "✨ Apply Background Theme", crop_apply_avatar: "✨ Save Profile Photo",
            bg_forest: "Royal Forest 🌲", bg_royal_sky: "Sky Kingdom ☁️", bg_royal_sunset: "Golden Canyon 🌅", bg_royal_aurora: "Crystal Frost ❄️", bg_obsidian: "Midnight Black ✨", bg_walnut: "Walnut Wood 🪵",
            bg_wood: "Classic Wood 🪵", bg_aurora: "Northern Lights", bg_nebula: "Cosmic Nebula",
            bg_oak: "Oak Wood", bg_cherry: "Cherry Wood", bg_ebony: "Ebony Wood",
            bg_clouds: "Golden Sky", bg_earth: "Earth & Space", bg_ocean: "Turquoise Sea",
            bg_puppy: "Cute Puppies", bg_cat: "Midnight Cat", bg_lake: "Night Lake", bg_cyber: "Cyber Racer",
            pal_default: "DEFAULT", pal_fluffy: "FLUFFY FUR (9 TILES) 🧸", pal_ebonygold: "EBONY & GOLD 👑",
            pal_inverted: "INVERTED NEON 🔄", pal_vivid: "VIVID NEON ⚡", pal_crystal: "CRYSTAL ICE 🧊",
            pal_lava: "VOLCANIC LAVA 🔥", pal_galaxy: "COSMIC GALAXY 🌌", pal_red: "CRIMSON LOVE ❤️",
            pal_emerald: "EMERALD FOREST 🌲", pal_sapphire: "SAPPHIRE OCEAN 🌊",
            pal_vaporwave: "CYBERPUNK NEON 🎆", pal_relaxing: "RELAXING PASTEL 🍃",
            toast_not_enough_gems_title: "INSUFFICIENT GEMS", toast_info_title: "INFO",
            toast_warn_title: "NOTICE", toast_wait_title: "PLEASE WAIT",
            toast_not_enough_gems_booster: "Not enough Gems! You need {cost} 💎 for this booster.",
            toast_not_enough_gems_refresh: "Not enough Gems! Refresh costs {cost} 💎.",
            toast_not_enough_gems_undo: "Not enough Gems! Undo costs {cost} 💎.",
            toast_not_enough_gems_swap: "Not enough Gems! Swap costs {cost} 💎.",
            toast_not_enough_gems_pack: "Not enough Gems! This bundle costs {cost} 💎.",
            toast_not_enough_gems_feature: "Not enough Gems! This feature costs {cost} 💎.",
            toast_not_enough_gems_theme: "Not enough Gems! This theme costs {cost} 💎.",
            toast_not_enough_gems_palette: "Not enough Gems! This palette costs {cost} 💎.",
            toast_no_undo_move: "No previous move available to undo!",
            toast_starting_purchase: "Connecting to {store} for purchase...",
            toast_restoring: "Checking your purchases with {store}...",
            toast_restore_title: "RESTORING",
            toast_restored_dev: "Purchases verified and updated! 👑",
            toast_restored_done_title: "RESTORED",
            toast_gems_added: "+{amount} 💎 Gems added to your balance!",
            toast_congrats_title: "CONGRATS",
            toast_starter_granted: "Starter Pack Granted! (+500 💎, 3x UFO, 3x Drone)",
            toast_pack_claimed_title: "PACK UNLOCKED",
            toast_vip_activated: "VIP Club Activated! Ad-Free Experience & +1,000 💎!",
            toast_vip_member_title: "VIP MEMBER",
            toast_purchase_ok: "Purchase completed successfully!",
            toast_purchase_fail: "Purchase was cancelled or could not be completed.",
            toast_vip_restored: "Your VIP & Ad-Free membership has been restored!",
            toast_nothing_to_restore: "No active purchases found to restore.",
            toast_booster_pack_mega: "Super Bundle Added! (3x UFO, 3x Drone, 3x Swap)",
            toast_pack_won_title: "BUNDLE ADDED",
            toast_booster_added: "{count}x {name} added to your inventory!",
            toast_booster_added_title: "BOOSTER ADDED",
            toast_reset_done: "Progress reset! Your Gems were kept 💎",
            toast_reset_title: "RESET",
            toast_theme_unlocked: "Congrats! {name} Theme Unlocked!",
            toast_custom_theme_unlocked: "Custom Photo Theme Unlocked for 250 💎!",
            toast_theme_unlocked_title: "THEME UNLOCKED",
            toast_palette_unlocked: "Congrats! {name} Palette Unlocked!",
            toast_palette_unlocked_title: "PALETTE UNLOCKED",
            toast_peek_unlocked: "Next-Tile Preview Unlocked for 10 Minutes! 🔮",
            toast_peek_free_unlocked: "Next-Tile Preview Unlocked FREE for 10 Minutes! 📺",
            toast_feature_unlocked: "UNLOCKED", toast_ad_reward: "AD REWARD",
            toast_ad_failed: "⚠️ Ad could not load, please try again.",
            toast_daily_already: "You already claimed today's reward! 🎁",
            toast_daily_claimed: "Daily Reward Claimed! +{gems} 💎",
            toast_daily_ufo: "Daily Reward! +{gems}💎 & 1x 🛸 UFO!",
            toast_daily_drone: "Daily Reward! +{gems}💎 & 1x 🎯 Drone!",
            toast_daily_mega: "LEGENDARY REWARD! +{gems}💎 +1x🛸 +1x🎯 Drone",
            daily_already_btn: "CLAIMED TODAY ✔",
            daily_claimed_sub: "Today's reward claimed! Check the timer for your next gift.",
            daily_keep_streak_sub: "Log in every day to keep your streak alive and earn gifts!",
            daily_day_n: "Day {n}", daily_day_7: "Day 7+ SUPER PACK",
            status_target_col: "Targeting Column {col}",
            status_ready_next: "Tap a column for your next shot",
            status_custom_bg_applied: "✨ Custom Background Photo Applied!",
            status_profile_bonus_gem: "🎁 +25 💎 Profile Gift Bonus Added!",
            status_profile_updated: "✏️ Profile Updated Successfully!",
            status_avatar_saved: "📸 Profile Photo Saved!",
            status_revived: "🛡️ Ad watched! Revived & bottom rows cleared.",
            status_2x_gems: "🎁 +{amount} 💎 2X Gems Added!",
            status_free_gems: "🎁 +{amount} 💎 Free Gems Added!",
            btn_2x_gems_dynamic: "🎁 GET 2X GEMS (+{amount} 💎)",
            btn_2x_gems_done: "✅ +{amount} 💎 2X Gems Claimed!",
            player_prefix: "Player_", guest_prefix: "Guest_",
            mission_claimed_btn: "CLAIMED", mission_level_label: "LEVEL {level}",
            mission_done_toast: "{label} Completed! (+{reward} 💎 Ready)",
            mission_done_ready_status: "🎯 Mission Ready: +{reward} Gems!",
            mission_claimed_toast: "{label} Claimed! (+{reward} 💎)",
            mission_claimed_status: "Mission complete! +{reward} Gems 💎",
            reward_claimed_title: "REWARD CLAIMED"
        },
        es: {
            gems: "Gemas", ufo_label: "OVNI", drone_label: "Dron",
            shop_specials_title: "OFERTAS ESPECIALES", shop_free_badge: "GRATIS",
            shop_free_gems_title: "GEMAS GRATIS", shop_free_gems_desc: "¡Mira un anuncio corto y gana +10 💎 al instante!",
            shop_watch_earn: "🎬 VER Y GANAR", starter_discount_badge: "70% DTO.",
            starter_full_title: "PAQUETE DE BIENVENIDA", starter_item_gems: "💎 500 Gemas", starter_item_ufo: "🛸 3x OVNI", starter_item_drone: "3x Dron",
            starter_offer_badge: "OFERTA • 70% DTO.", starter_offer_title: "Pack Inicial", starter_offer_subtitle: "Empieza Gridoria con gran ventaja.", starter_offer_btn_label: "Obtener", starter_offer_dismiss: "Luego",
            shop_gems_section: "PAQUETES DE GEMAS", shop_pack_100: "Puñado de Gemas", shop_pack_500: "Bolsa de Gemas", shop_pack_1200: "Cofre de Gemas", shop_pack_3000: "Bóveda de Gemas",
            ribbon_popular: "POPULAR", ribbon_bestseller: "MÁS VENDIDO", ribbon_bestvalue: "MEJOR VALOR", ribbon_save: "AHORRA 30%",
            bonus_20: "+20% BONUS EXTRA", bonus_50: "+50% BONUS EXTRA", bonus_100: "+100% BONUS EXTRA",
            shop_boosters_section: "TIENDA DE POTENCIADORES", shop_booster_ufo_name: "5x Rayo OVNI", shop_booster_ufo_desc: "Abduce cualquier bloque seleccionado.",
            shop_booster_drone_name: "5x Ataque Dron", shop_booster_drone_desc: "Destruye 5 bloques con precisión.", shop_booster_swap_name: "5x Intercambio", shop_booster_swap_desc: "Intercambia la ficha actual por la siguiente.",
            shop_mega_bundle_name: "SÚPER PACK", shop_mega_bundle_desc: "3x OVNI + 3x Dron + 3x Cambio",
            peek_title: "Vista Previa", peek_subtitle: "Desbloquea la siguiente ficha por 10 minutos.", peek_or: "O", peek_ad_btn: "Obtener",
            profile_rank_master: "🏆 Jugador Maestro", profile_level_badge: "Nivel 21", ach_completed: "COMPLETADO", btn_themes: "🎨 TEMAS", btn_go_shop: "💎 IR A TIENDA",
            lb_you: "(Tú)", lb_weekly_leaders: "🔥 SEMANALES", lb_block_suffix: "Bloque",
            settings_tab_themes: "🪵 TEMAS DE FONDO", settings_tab_colors: "🎨 PALETAS", settings_rate_title: "Califícanos", settings_rate_sub: "Apóyanos con 5 estrellas",
            settings_ach_title: "Logros", settings_ach_sub: "Ver medallas y XP", settings_update_title: "Buscar Actualizaciones", settings_update_sub: "Obtén las novedades",
            unlocked: "DESBLOQUEADO ✓", unlocked_badge: "✓ ABIERTO", buy_250_btn: "💎 250 COMPRAR", cancel_btn: "CANCELAR",
            toast_not_enough_gems_title: "GEMAS INSUFICIENTES", toast_info_title: "INFO", daily_day_n: "Día {n}", daily_day_7: "Día 7+ SÚPER PACK"
        },
        de: {
            gems: "Diamanten", ufo_label: "UFO", drone_label: "Drohne",
            shop_specials_title: "SONDERANGEBOTE & GESCHENKE", shop_free_badge: "GRATIS",
            shop_free_gems_title: "GRATIS-DIAMANTEN", shop_free_gems_desc: "Sieh dir ein kurzes Video an für sofort +10 💎!",
            shop_watch_earn: "🎬 ANSEHEN", starter_discount_badge: "70% RABATT",
            starter_full_title: "WILLKOMMENS-STARTERPAKET", starter_item_gems: "💎 500 Diamanten", starter_item_ufo: "🛸 3x UFO", starter_item_drone: "3x Drohne",
            starter_offer_badge: "ANGEBOT • 70% RABATT", starter_offer_title: "Starterpaket", starter_offer_subtitle: "Starte mit voller taktischer Power!", starter_offer_btn_label: "Holen", starter_offer_dismiss: "Später",
            shop_gems_section: "DIAMANTEN-PAKETE", shop_pack_100: "Handvoll Diamanten", shop_pack_500: "Diamantenbeutel", shop_pack_1200: "Diamantentruhe", shop_pack_3000: "Tresor",
            ribbon_popular: "BELIEBT", ribbon_bestseller: "BESTSELLER", ribbon_bestvalue: "BESTER WERT", ribbon_save: "30% SPAREN",
            bonus_20: "+20% EXTRA", bonus_50: "+50% EXTRA", bonus_100: "+100% EXTRA",
            shop_boosters_section: "BOOSTER-SHOP", shop_booster_ufo_name: "5x UFO-Strahl", shop_booster_ufo_desc: "Entfernt jeden beliebigen Block.",
            shop_booster_drone_name: "5x Drohnen-Schlag", shop_booster_drone_desc: "Zerstört 5 Blöcke präzise.", shop_booster_swap_name: "5x Tausch", shop_booster_swap_desc: "Tauscht den aktuellen Schussstein.",
            shop_mega_bundle_name: "SUPER-BUNDLE", shop_mega_bundle_desc: "3x UFO + 3x Drohne + 3x Tausch",
            peek_title: "Vorschau", peek_subtitle: "Nächsten Block für 10 Minuten anzeigen.", peek_or: "ODER", peek_ad_btn: "Freischalten",
            profile_rank_master: "🏆 Meisterstratege", profile_level_badge: "Level 21", ach_completed: "FERTIG", btn_themes: "🎨 DESIGNS", btn_go_shop: "💎 ZUM SHOP",
            lb_you: "(Du)", lb_weekly_leaders: "🔥 WOCHENBESTE", lb_block_suffix: "Block",
            settings_tab_themes: "🪵 HINTERGRÜNDE", settings_tab_colors: "🎨 FARBPALETTEN", settings_rate_title: "Bewerte uns", settings_rate_sub: "Unterstütze uns mit 5 Sternen",
            settings_ach_title: "Erfolge", settings_ach_sub: "Abzeichen & XP ansehen", settings_update_title: "Updates prüfen", settings_update_sub: "Neueste Version laden",
            unlocked: "FREIGESCHALTET ✓", unlocked_badge: "✓ FREI", buy_250_btn: "💎 250 KAUFEN", cancel_btn: "ABBRECHEN",
            toast_not_enough_gems_title: "NICHT GENUG DIAMANTEN", toast_info_title: "INFO", daily_day_n: "Tag {n}", daily_day_7: "Tag 7+ SUPERPAKET"
        },
        fr: {
            gems: "Gemmes", ufo_label: "OVNI", drone_label: "Drone",
            shop_specials_title: "OFFRES SPÉCIALES", shop_free_badge: "GRATUIT",
            shop_free_gems_title: "GEMMES GRATUITES", shop_free_gems_desc: "Regardez une courte pub pour +10 💎 instantanés !",
            shop_watch_earn: "🎬 VOIR & GAGNER", starter_discount_badge: "-70%",
            starter_full_title: "PACK DE BIENVENUE", starter_item_gems: "💎 500 Gemmes", starter_item_ufo: "🛸 3x OVNI", starter_item_drone: "3x Drone",
            starter_offer_badge: "OFFRE SPÉCIALE • -70%", starter_offer_title: "Pack Départ", starter_offer_subtitle: "Démarrez Gridoria avec un avantage tactique.", starter_offer_btn_label: "Obtenir", starter_offer_dismiss: "Plus tard",
            shop_gems_section: "PACKS DE GEMMES", shop_pack_100: "Poignée de Gemmes", shop_pack_500: "Bourse de Gemmes", shop_pack_1200: "Coffre de Gemmes", shop_pack_3000: "Trésor",
            ribbon_popular: "POPULAIRE", ribbon_bestseller: "BEST-SELLER", ribbon_bestvalue: "MEILLEURE OFFRE", ribbon_save: "ÉCONOMISEZ 30%",
            bonus_20: "+20% BONUS", bonus_50: "+50% BONUS", bonus_100: "+100% BONUS",
            shop_boosters_section: "BOUTIQUE BOOSTERS", shop_booster_ufo_name: "5x Rayon OVNI", shop_booster_ufo_desc: "Élimine n'importe quel bloc ciblé.",
            shop_booster_drone_name: "5x Frappe Drone", shop_booster_drone_desc: "Détruit 5 blocs groupés.", shop_booster_swap_name: "5x Échange", shop_booster_swap_desc: "Échange le bloc prêt avec le suivant.",
            shop_mega_bundle_name: "SUPER PACK", shop_mega_bundle_desc: "3x OVNI + 3x Drone + 3x Échange",
            peek_title: "Aperçu", peek_subtitle: "Débloquez le bloc suivant pendant 10 minutes.", peek_or: "OU", peek_ad_btn: "Obtenir",
            profile_rank_master: "🏆 Stratège Maître", profile_level_badge: "Niveau 21", ach_completed: "TERMINÉ", btn_themes: "🎨 THÈMES", btn_go_shop: "💎 BOUTIQUE",
            lb_you: "(Vous)", lb_weekly_leaders: "🔥 HEBDOMADAIRE", lb_block_suffix: "Bloc",
            settings_tab_themes: "🪵 ARRIÈRE-PLANS", settings_tab_colors: "🎨 PALETTES", settings_rate_title: "Notez-nous", settings_rate_sub: "Soutenez-nous avec 5 étoiles",
            settings_ach_title: "Succès", settings_ach_sub: "Voir XP et badges", settings_update_title: "Mises à jour", settings_update_sub: "Vérifier la dernière version",
            unlocked: "DÉBLOQUÉ ✓", unlocked_badge: "✓ OUVERT", buy_250_btn: "💎 250 ACHETER", cancel_btn: "ANNULER",
            toast_not_enough_gems_title: "GEMMES INSUFFISANTES", toast_info_title: "INFO", daily_day_n: "Jour {n}", daily_day_7: "Jour 7+ SUPER PACK"
        },
        pt: {
            gems: "Gemas", ufo_label: "OVNI", drone_label: "Drone",
            shop_specials_title: "OFERTAS ESPECIAIS", shop_free_badge: "GRÁTIS",
            shop_free_gems_title: "GEMAS GRÁTIS", shop_free_gems_desc: "Assista a um anúncio rápido e ganhe +10 💎 agora!",
            shop_watch_earn: "🎬 ASSISTIR", starter_discount_badge: "70% OFF",
            starter_full_title: "PACOTE DE BOAS-VINDAS", starter_item_gems: "💎 500 Gemas", starter_item_ufo: "🛸 3x OVNI", starter_item_drone: "3x Drone",
            starter_offer_badge: "OFERTA • 70% OFF", starter_offer_title: "Pacote Inicial", starter_offer_subtitle: "Comece sua jornada com reforços táticos.", starter_offer_btn_label: "Obter", starter_offer_dismiss: "Depois",
            shop_gems_section: "PACOTES DE GEMAS", shop_pack_100: "Punhado de Gemas", shop_pack_500: "Bolsa de Gemas", shop_pack_1200: "Baú de Gemas", shop_pack_3000: "Cofre de Gemas",
            ribbon_popular: "POPULAR", ribbon_bestseller: "MAIS VENDIDO", ribbon_bestvalue: "MELHOR VALOR", ribbon_save: "ECONOMIZE 30%",
            bonus_20: "+20% BÔNUS", bonus_50: "+50% BÔNUS", bonus_100: "+100% BÔNUS",
            shop_boosters_section: "LOJA DE REFORÇOS", shop_booster_ufo_name: "5x Raio OVNI", shop_booster_ufo_desc: "Abduz qualquer bloco escolhido.",
            shop_booster_drone_name: "5x Ataque Drone", shop_booster_drone_desc: "Destrói 5 blocos com precisão.", shop_booster_swap_name: "5x Troca", shop_booster_swap_desc: "Troca o bloco atual pelo próximo.",
            shop_mega_bundle_name: "SUPER PACOTE", shop_mega_bundle_desc: "3x OVNI + 3x Drone + 3x Troca",
            peek_title: "Prévia", peek_subtitle: "Veja o próximo bloco por 10 minutos.", peek_or: "OU", peek_ad_btn: "Pegar",
            profile_rank_master: "🏆 Mestre Tático", profile_level_badge: "Nível 21", ach_completed: "CONCLUÍDO", btn_themes: "🎨 TEMAS", btn_go_shop: "💎 IR À LOJA",
            lb_you: "(Você)", lb_weekly_leaders: "🔥 SEMANAIS", lb_block_suffix: "Bloco",
            settings_tab_themes: "🪵 FUNDOS", settings_tab_colors: "🎨 CORES", settings_rate_title: "Avalie-nos", settings_rate_sub: "Apoie com 5 estrelas na loja",
            settings_ach_title: "Conquistas", settings_ach_sub: "Veja suas medalhas e XP", settings_update_title: "Atualizações", settings_update_sub: "Verificar nova versão",
            unlocked: "DESBLOQUEADO ✓", unlocked_badge: "✓ ABERTO", buy_250_btn: "💎 250 COMPRAR", cancel_btn: "CANCELAR",
            toast_not_enough_gems_title: "GEMAS INSUFICIENTES", toast_info_title: "INFO", daily_day_n: "Dia {n}", daily_day_7: "Dia 7+ SUPER PACOTE"
        },
        it: {
            gems: "Gemme", ufo_label: "UFO", drone_label: "Drone",
            shop_specials_title: "OFFERTE SPECIALI", shop_free_badge: "GRATIS",
            shop_free_gems_title: "GEMME GRATIS", shop_free_gems_desc: "Guarda un breve annuncio e ricevi +10 💎 subito!",
            shop_watch_earn: "🎬 GUARDA", starter_discount_badge: "-70%",
            starter_full_title: "PACCHETTO BENVENUTO", starter_item_gems: "💎 500 Gemme", starter_item_ufo: "🛸 3x UFO", starter_item_drone: "3x Drone",
            starter_offer_badge: "OFFERTA • -70%", starter_offer_title: "Starter Pack", starter_offer_subtitle: "Inizia Gridoria con una marcia in più.", starter_offer_btn_label: "Ottieni", starter_offer_dismiss: "Più tardi",
            shop_gems_section: "PACCHETTI GEMME", shop_pack_100: "Manciata di Gemme", shop_pack_500: "Sacchetto Gemme", shop_pack_1200: "Forziere Gemme", shop_pack_3000: "Tesoro",
            ribbon_popular: "POPOLARE", ribbon_bestseller: "PIÙ VENDUTO", ribbon_bestvalue: "MIGLIOR VALORE", ribbon_save: "RISPARMIA 30%",
            bonus_20: "+20% BONUS", bonus_50: "+50% BONUS", bonus_100: "+100% BONUS",
            shop_boosters_section: "NEGOZIO POTENZIAMENTI", shop_booster_ufo_name: "5x Raggio UFO", shop_booster_ufo_desc: "Rapisci qualsiasi blocco dal tabellone.",
            shop_booster_drone_name: "5x Attacco Drone", shop_booster_drone_desc: "Distruggi 5 blocchi mirati.", shop_booster_swap_name: "5x Scambio", shop_booster_swap_desc: "Scambia il blocco attuale col prossimo.",
            shop_mega_bundle_name: "SUPER PACCHETTO", shop_mega_bundle_desc: "3x UFO + 3x Drone + 3x Scambio",
            peek_title: "Anteprima", peek_subtitle: "Sblocca l'anteprima del prossimo blocco per 10 minuti.", peek_or: "O", peek_ad_btn: "Ottieni",
            profile_rank_master: "🏆 Stratega Maestro", profile_level_badge: "Livello 21", ach_completed: "COMPLETATO", btn_themes: "🎨 TEMI", btn_go_shop: "💎 NEGOZIO",
            lb_you: "(Tu)", lb_weekly_leaders: "🔥 SETTIMANA", lb_block_suffix: "Blocco",
            settings_tab_themes: "🪵 SFONDI", settings_tab_colors: "🎨 PALETTE", settings_rate_title: "Valutaci", settings_rate_sub: "Supportaci con 5 stelle",
            settings_ach_title: "Obiettivi", settings_ach_sub: "Vedi badge e XP", settings_update_title: "Aggiornamenti", settings_update_sub: "Controlla nuove versioni",
            unlocked: "SBLOCCATO ✓", unlocked_badge: "✓ APERTO", buy_250_btn: "💎 250 ACQUISTA", cancel_btn: "ANNULLA",
            toast_not_enough_gems_title: "GEMME INSUFFICIENTI", toast_info_title: "INFO", daily_day_n: "Giorno {n}", daily_day_7: "Giorno 7+ SUPER PACK"
        },
        ru: {
            gems: "Кристаллы", ufo_label: "НЛО", drone_label: "Дрон",
            shop_specials_title: "СПЕЦПРЕДЛОЖЕНИЯ И ПОДАРКИ", shop_free_badge: "БЕСПЛАТНО",
            shop_free_gems_title: "БЕСПЛАТНЫЕ КРИСТАЛЛЫ", shop_free_gems_desc: "Посмотрите короткую рекламу и получите +10 💎!",
            shop_watch_earn: "🎬 СМОТРЕТЬ", starter_discount_badge: "СКИДКА 70%",
            starter_full_title: "СТАРТОВЫЙ НАБОР", starter_item_gems: "💎 500 Кристаллов", starter_item_ufo: "🛸 3x НЛО", starter_item_drone: "3x Дрон",
            starter_offer_badge: "АКЦИЯ • СКИДКА 70%", starter_offer_title: "Стартовый набор", starter_offer_subtitle: "Мощный старт в мире Gridoria.", starter_offer_btn_label: "Получить", starter_offer_dismiss: "Позже",
            shop_gems_section: "НАБОРЫ КРИСТАЛЛОВ", shop_pack_100: "Горсть кристаллов", shop_pack_500: "Мешочек кристаллов", shop_pack_1200: "Сундук кристаллов", shop_pack_3000: "Сокровищница",
            ribbon_popular: "ПОПУЛЯРНО", ribbon_bestseller: "ХИТ ПРОДАЖ", ribbon_bestvalue: "ВЫГОДА", ribbon_save: "ВЫГОДА 30%",
            bonus_20: "+20% БОНУС", bonus_50: "+50% БОНУС", bonus_100: "+100% БОНУС",
            shop_boosters_section: "МАГАЗИН БУСТЕРОВ", shop_booster_ufo_name: "5x Луч НЛО", shop_booster_ufo_desc: "Удаляет любой выбранный блок с поля.",
            shop_booster_drone_name: "5x Удар Дрона", shop_booster_drone_desc: "Уничтожает до 5 блоков точным ударом.", shop_booster_swap_name: "5x Обмен", shop_booster_swap_desc: "Меняет текущий блок со следующим.",
            shop_mega_bundle_name: "СУПЕР НАБОР", shop_mega_bundle_desc: "3x НЛО + 3x Дрон + 3x Обмен",
            peek_title: "Предпросмотр", peek_subtitle: "Видимость следующего блока на 10 минут.", peek_or: "ИЛИ", peek_ad_btn: "Получить",
            profile_rank_master: "🏆 Мастер стратегии", profile_level_badge: "Уровень 21", ach_completed: "ВЫПОЛНЕНО", btn_themes: "🎨 ТЕМЫ", btn_go_shop: "💎 В МАГАЗИН",
            lb_you: "(Вы)", lb_weekly_leaders: "🔥 НЕДЕЛЯ", lb_block_suffix: "Блок",
            settings_tab_themes: "🪵 ФОНЫ", settings_tab_colors: "🎨 ПАЛИТРЫ", settings_rate_title: "Оценить игру", settings_rate_sub: "Поддержите нас оценкой 5★",
            settings_ach_title: "Достижения", settings_ach_sub: "Просмотр наград и опыта", settings_update_title: "Обновления", settings_update_sub: "Проверить новую версию",
            unlocked: "ОТКРЫТО ✓", unlocked_badge: "✓ ОТКРЫТО", buy_250_btn: "💎 250 КУПИТЬ", cancel_btn: "ОТМЕНА",
            toast_not_enough_gems_title: "МАЛО КРИСТАЛЛОВ", toast_info_title: "ИНФО", daily_day_n: "День {n}", daily_day_7: "День 7+ СУПЕР НАБОР"
        }
    };

    Object.keys(EXTRA_TRANSLATIONS).forEach(lang => {
        if (TRANSLATIONS[lang]) {
            Object.assign(TRANSLATIONS[lang], EXTRA_TRANSLATIONS[lang]);
        }
    });

    const EXTRA_V2 = {
        tr: {
            free_short: "ÜCRETSİZ",
            daily_ready_label: "HAZIR!",
            music_on: "MÜZİK AÇIK", music_off: "MÜZİK KAPALI", music_sub: "Ortam Melodisi",
            notif_on: "BİLDİRİM AÇIK", notif_off: "BİLDİRİM KAPALI", notif_sub: "Günlük Hatırlatma",
            lang_title: "DİL SEÇİMİ",
            privacy_title: "Gizlilik Politikası", privacy_sub: "Veri kullanımı ve reklam tercihleri",
            privacy_modal_title: "🔒 Gizlilik Politikası Özeti",
            privacy_modal_body: "Gridoria oyun ilerlemenizi ve ayarlarınızı cihazınızda yerel olarak saklar. Liderlik tablosunda yalnızca seçtiğiniz takma ad, avatar ve en yüksek skor Firebase üzerinde paylaşılır. Reklamlar Google AdMob, satın alımlar ise Google Play / App Store tarafından güvenli biçimde işlenir. İstediğiniz zaman Ayarlar'dan oyun ilerlemenizi sıfırlayabilirsiniz.",
            privacy_close: "Tamam",
            share_score: "📤 SKORUMU PAYLAŞ",
            share_text: "Gridoria'da {score} puan yaptım ve en büyük bloğum {tile}! Skorunu geçebilir misin? 🏆",
            copied_score: "Skor panoya kopyalandı! 📋",
            onboarding_tip: "Sütuna dokun ve fırlat!",
            weekly_reset_label: "Haftalık sıfırlamaya: {time}",
            update_ready_title: "Yeni sürüm hazır! Güncellemek için yeniden başlatın.",
            update_ready_btn: "YENİDEN BAŞLAT",
            toast_rate_thanks: "Teşekkürler! Oyunumuzu puanladığınız için mutluyuz ⭐",
            toast_update_checking: "Google Play güncellemeleri kontrol ediliyor...",
            toast_update_check_title: "KONTROL",
            toast_update_latest: "En güncel Gridoria sürümünü kullanıyorsunuz! ✅",
            toast_peek_active: "Sıradaki Taş Görünürlüğü Aktif! ({time} kaldı)",
            toast_active_feature_title: "AKTİF ÖZELLİK",
            toast_target_reached_title: "HEDEF ULAŞILDI!",
            toast_target_reached_body: "🎉 SÜPER! {reached} hedefine ulaşıldı! (+{gems} 💎)\nYeni Hedef: {next}",
            popup_fever_x2: "+{pts} ATEŞ x2!"
        },
        en: {
            free_short: "FREE",
            daily_ready_label: "READY!",
            music_on: "MUSIC ON", music_off: "MUSIC OFF", music_sub: "Ambient Melody",
            notif_on: "ALERTS ON", notif_off: "ALERTS OFF", notif_sub: "Daily Reminder",
            lang_title: "LANGUAGE",
            privacy_title: "Privacy Policy", privacy_sub: "Data usage & ad preferences",
            privacy_modal_title: "🔒 Privacy Policy Summary",
            privacy_modal_body: "Gridoria stores your game progress and preferences locally on your device. Only your chosen nickname, avatar, and high score are synced to the global leaderboard. Ads are served securely by Google AdMob, and in-app purchases are processed by Google Play / App Store. You can reset your local game progress anytime in Settings.",
            privacy_close: "Got It",
            share_score: "📤 SHARE SCORE",
            share_text: "I scored {score} in Gridoria with a {tile} block! Can you beat my score? 🏆",
            copied_score: "Score copied to clipboard! 📋",
            onboarding_tip: "Tap any column to launch!",
            weekly_reset_label: "Weekly reset in: {time}",
            update_ready_title: "Update ready! Restart to apply the latest version.",
            update_ready_btn: "RESTART",
            toast_rate_thanks: "Thank you for rating Gridoria! ⭐",
            toast_update_checking: "Checking Google Play for updates...",
            toast_update_check_title: "UPDATE CHECK",
            toast_update_latest: "You are on the latest version of Gridoria! ✅",
            toast_peek_active: "Next-Tile Preview Active! ({time} left)",
            toast_active_feature_title: "ACTIVE",
            toast_target_reached_title: "GOAL REACHED!",
            toast_target_reached_body: "🎉 AWESOME! Reached {reached}! (+{gems} 💎)\nNew Goal: {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        },
        es: {
            free_short: "GRATIS",
            daily_ready_label: "¡LISTO!",
            music_on: "MÚSICA ON", music_off: "MÚSICA OFF", music_sub: "Melodía Ambiental",
            notif_on: "AVISOS ON", notif_off: "AVISOS OFF", notif_sub: "Recordatorio Diario",
            lang_title: "IDIOMA",
            privacy_title: "Política de Privacidad", privacy_sub: "Uso de datos y anuncios",
            privacy_modal_title: "🔒 Resumen de Privacidad",
            privacy_modal_body: "Gridoria guarda tu progreso localmente en tu dispositivo. Solo tu apodo, avatar y mejor puntuación se sincronizan en la clasificación global. Los anuncios se gestionan mediante Google AdMob y las compras mediante Google Play / App Store.",
            privacy_close: "Entendido",
            share_score: "📤 COMPARTIR",
            share_text: "¡Logré {score} puntos en Gridoria con el bloque {tile}! ¿Puedes superarlo? 🏆",
            copied_score: "¡Puntuación copiada! 📋",
            onboarding_tip: "¡Toca una columna para lanzar!",
            weekly_reset_label: "Reinicio semanal: {time}",
            update_ready_title: "¡Actualización lista! Reinicia para aplicar.",
            update_ready_btn: "REINICIAR",
            toast_rate_thanks: "¡Gracias por valorar Gridoria! ⭐",
            toast_update_checking: "Buscando actualizaciones...",
            toast_update_check_title: "CONTROL",
            toast_update_latest: "¡Tienes la última versión de Gridoria! ✅",
            toast_peek_active: "¡Vista previa activa! ({time} restante)",
            toast_active_feature_title: "ACTIVO",
            toast_target_reached_title: "¡META LOGRADA!",
            toast_target_reached_body: "🎉 ¡GENIAL! Meta {reached} lograda (+{gems} 💎)\nNueva Meta: {next}",
            popup_fever_x2: "+{pts} FIEBRE x2!"
        },
        de: {
            free_short: "GRATIS",
            daily_ready_label: "BEREIT!",
            music_on: "MUSIK AN", music_off: "MUSIK AUS", music_sub: "Ambient-Musik",
            notif_on: "ALARME AN", notif_off: "ALARME AUS", notif_sub: "Tägliche Erinnerung",
            lang_title: "SPRACHE",
            privacy_title: "Datenschutz", privacy_sub: "Datennutzung & Werbung",
            privacy_modal_title: "🔒 Datenschutz-Übersicht",
            privacy_modal_body: "Gridoria speichert deinen Fortschritt lokal auf deinem Gerät. Nur dein Spitzname, Avatar und Highscore werden für die Rangliste synchronisiert. Werbung läuft über Google AdMob und Käufe über Google Play / App Store.",
            privacy_close: "Verstanden",
            share_score: "📤 TEILEN",
            share_text: "Ich habe {score} Punkte in Gridoria mit Block {tile} erreicht! Schaffst du mehr? 🏆",
            copied_score: "Ergebnis kopiert! 📋",
            onboarding_tip: "Tippe eine Spalte zum Werfen!",
            weekly_reset_label: "Wöchentlicher Reset: {time}",
            update_ready_title: "Update bereit! Zum Aktualisieren neu starten.",
            update_ready_btn: "NEUSTART",
            toast_rate_thanks: "Danke für deine Bewertung! ⭐",
            toast_update_checking: "Suche nach Updates...",
            toast_update_check_title: "PRÜFUNG",
            toast_update_latest: "Du nutzt die neueste Version! ✅",
            toast_peek_active: "Vorschau aktiv! (noch {time})",
            toast_active_feature_title: "AKTIV",
            toast_target_reached_title: "ZIEL ERREICHT!",
            toast_target_reached_body: "🎉 STARK! {reached} erreicht (+{gems} 💎)\nNeues Ziel: {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        },
        fr: {
            free_short: "GRATUIT",
            daily_ready_label: "PRÊT !",
            music_on: "MUSIQUE ON", music_off: "MUSIQUE OFF", music_sub: "Mélodie Ambiante",
            notif_on: "ALERTES ON", notif_off: "ALERTES OFF", notif_sub: "Rappel Quotidien",
            lang_title: "LANGUE",
            privacy_title: "Confidentialité", privacy_sub: "Données et publicité",
            privacy_modal_title: "🔒 Politique de Confidentialité",
            privacy_modal_body: "Gridoria enregistre votre progression localement sur votre appareil. Seuls votre pseudo, avatar et meilleur score sont synchronisés pour le classement. Les publicités passent par Google AdMob et les achats par Google Play / App Store.",
            privacy_close: "Compris",
            share_score: "📤 PARTAGER",
            share_text: "J'ai fait {score} pts sur Gridoria avec le bloc {tile} ! Tu peux me battre ? 🏆",
            copied_score: "Score copié ! 📋",
            onboarding_tip: "Touchez une colonne pour lancer !",
            weekly_reset_label: "Réinitialisation: {time}",
            update_ready_title: "Mise à jour prête ! Redémarrez.",
            update_ready_btn: "REDÉMARRER",
            toast_rate_thanks: "Merci d'avoir noté Gridoria ! ⭐",
            toast_update_checking: "Recherche de mises à jour...",
            toast_update_check_title: "CONTRÔLE",
            toast_update_latest: "Vous utilisez la dernière version ! ✅",
            toast_peek_active: "Aperçu actif ! ({time} restant)",
            toast_active_feature_title: "ACTIF",
            toast_target_reached_title: "OBJECTIF ATTEINT !",
            toast_target_reached_body: "🎉 BRAVO ! {reached} atteint (+{gems} 💎)\nNouvel Objectif : {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        },
        pt: {
            free_short: "GRÁTIS",
            daily_ready_label: "PRONTO!",
            music_on: "MÚSICA ON", music_off: "MÚSICA OFF", music_sub: "Melodia Ambiente",
            notif_on: "AVISOS ON", notif_off: "AVISOS OFF", notif_sub: "Lembrete Diário",
            lang_title: "IDIOMA",
            privacy_title: "Privacidade", privacy_sub: "Dados e anúncios",
            privacy_modal_title: "🔒 Resumo de Privacidade",
            privacy_modal_body: "O Gridoria salva seu progresso localmente no dispositivo. Apenas seu apelido, avatar e recorde são enviados ao ranking global. Anúncios são geridos pelo Google AdMob e compras pelo Google Play / App Store.",
            privacy_close: "Entendi",
            share_score: "📤 COMPARTILHAR",
            share_text: "Fiz {score} pontos no Gridoria com o bloco {tile}! Consegue superar? 🏆",
            copied_score: "Pontuação copiada! 📋",
            onboarding_tip: "Toque em uma coluna para lançar!",
            weekly_reset_label: "Reinício semanal: {time}",
            update_ready_title: "Atualização pronta! Reinicie.",
            update_ready_btn: "REINICIAR",
            toast_rate_thanks: "Obrigado por avaliar o Gridoria! ⭐",
            toast_update_checking: "Verificando atualizações...",
            toast_update_check_title: "VERIFICAR",
            toast_update_latest: "Você já está na versão mais recente! ✅",
            toast_peek_active: "Prévia ativa! ({time} restante)",
            toast_active_feature_title: "ATIVO",
            toast_target_reached_title: "META ALCANÇADA!",
            toast_target_reached_body: "🎉 INCRÍVEL! Meta {reached} (+{gems} 💎)\nNova Meta: {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        },
        it: {
            free_short: "GRATIS",
            daily_ready_label: "PRONTO!",
            music_on: "MUSICA ON", music_off: "MUSICA OFF", music_sub: "Melodia Ambient",
            notif_on: "AVVISI ON", notif_off: "AVVISI OFF", notif_sub: "Promemoria Giornaliero",
            lang_title: "LINGUA",
            privacy_title: "Privacy", privacy_sub: "Dati e annunci",
            privacy_modal_title: "🔒 Riepilogo Privacy",
            privacy_modal_body: "Gridoria salva i progressi in locale sul dispositivo. Solo nickname, avatar e record vengono sincronizzati nella classifica globale. Annunci gestiti da Google AdMob e acquisti da Google Play / App Store.",
            privacy_close: "Ho capito",
            share_score: "📤 CONDIVIDI",
            share_text: "Ho fatto {score} punti su Gridoria con il blocco {tile}! Riesci a superarmi? 🏆",
            copied_score: "Punteggio copiato! 📋",
            onboarding_tip: "Tocca una colonna per lanciare!",
            weekly_reset_label: "Reset settimanale: {time}",
            update_ready_title: "Aggiornamento pronto! Riavvia.",
            update_ready_btn: "RIAVVIA",
            toast_rate_thanks: "Grazie per aver valutato Gridoria! ⭐",
            toast_update_checking: "Controllo aggiornamenti...",
            toast_update_check_title: "CONTROLLO",
            toast_update_latest: "Stai usando l'ultima versione! ✅",
            toast_peek_active: "Anteprima attiva! ({time} rimasti)",
            toast_active_feature_title: "ATTIVO",
            toast_target_reached_title: "OBIETTIVO RAGGIUNTO!",
            toast_target_reached_body: "🎉 GRANDE! {reached} raggiunto (+{gems} 💎)\nNuovo Obiettivo: {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        },
        ru: {
            free_short: "БЕСПЛ.",
            daily_ready_label: "ГОТОВО!",
            music_on: "МУЗЫКА ВКЛ", music_off: "МУЗЫКА ВЫКЛ", music_sub: "Фоновая мелодия",
            notif_on: "УВЕДОМ. ВКЛ", notif_off: "УВЕДОМ. ВЫКЛ", notif_sub: "Ежедневное напоминание",
            lang_title: "ЯЗЫК",
            privacy_title: "Конфиденциальность", privacy_sub: "Данные и реклама",
            privacy_modal_title: "🔒 Политика конфиденциальности",
            privacy_modal_body: "Gridoria хранит прогресс локально на вашем устройстве. Для таблицы лидеров передаются только ник, аватар и рекорд. Реклама обрабатывается Google AdMob, покупки — Google Play / App Store.",
            privacy_close: "Понятно",
            share_score: "📤 ПОДЕЛИТЬСЯ",
            share_text: "Я набрал {score} очков в Gridoria с блоком {tile}! Сможешь больше? 🏆",
            copied_score: "Счёт скопирован! 📋",
            onboarding_tip: "Нажмите на столбец для броска!",
            weekly_reset_label: "Сброс недели через: {time}",
            update_ready_title: "Обновление готово! Перезапустите.",
            update_ready_btn: "ПЕРЕЗАПУСК",
            toast_rate_thanks: "Спасибо за оценку Gridoria! ⭐",
            toast_update_checking: "Проверка обновлений...",
            toast_update_check_title: "ПРОВЕРКА",
            toast_update_latest: "У вас последняя версия Gridoria! ✅",
            toast_peek_active: "Предпросмотр активен! (осталось {time})",
            toast_active_feature_title: "АКТИВНО",
            toast_target_reached_title: "ЦЕЛЬ ДОСТИГНУТА!",
            toast_target_reached_body: "🎉 ОТЛИЧНО! Достигнуто {reached} (+{gems} 💎)\nНовая цель: {next}",
            popup_fever_x2: "+{pts} FEVER x2!"
        }
    };
    Object.keys(EXTRA_V2).forEach(lang => {
        if (TRANSLATIONS[lang]) Object.assign(TRANSLATIONS[lang], EXTRA_V2[lang]);
    });
    const EXTRA_POLISH = {
        tr: { wood_edition: "AHŞAP EDİSYON", crop_title_default: "✂️ Fotoğrafı Ayarla" },
        en: { wood_edition: "WOOD EDITION", crop_title_default: "✂️ Adjust Photo" },
        es: { wood_edition: "EDICIÓN MADERA", crop_title_default: "✂️ Ajustar Foto" },
        de: { wood_edition: "HOLZ-EDITION", crop_title_default: "✂️ Foto anpassen" },
        fr: { wood_edition: "ÉDITION BOIS", crop_title_default: "✂️ Ajuster la photo" },
        pt: { wood_edition: "EDIÇÃO MADEIRA", crop_title_default: "✂️ Ajustar Foto" },
        it: { wood_edition: "EDIZIONE LEGNO", crop_title_default: "✂️ Regola Foto" },
        ru: { wood_edition: "ДЕРЕВЯННОЕ ИЗДАНИЕ", crop_title_default: "✂️ Настроить фото" }
    };
    Object.keys(EXTRA_POLISH).forEach(lang => {
        if (TRANSLATIONS[lang]) {
            Object.assign(TRANSLATIONS[lang], EXTRA_POLISH[lang]);
        }
    });

    let currentLang = 'en';

    function detectDeviceLanguage() {
        try {
            // 0. Respect explicit language preference saved by user if no forced native override
            const savedUserLang = localStorage.getItem('gridoria_user_language');
            if (savedUserLang && SUPPORTED_LANGS.includes(savedUserLang) && !window.nativeSystemLanguage) {
                return savedUserLang;
            }
            // 1. Injected by Native iOS (Swift) / Android (Kotlin) Bridge
            if (window.nativeSystemLanguage) {
                const code = String(window.nativeSystemLanguage).toLowerCase().split('-')[0].split('_')[0];
                if (SUPPORTED_LANGS.includes(code)) return code;
                return 'en';
            }

            // 2. Intl API (reflects active device system locale accurately in WebViews)
            if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
                const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
                if (intlLocale) {
                    const code = intlLocale.toLowerCase().split('-')[0].split('_')[0];
                    if (SUPPORTED_LANGS.includes(code)) return code;
                }
            }

            // 3. navigator.languages
            if (navigator.languages && navigator.languages.length > 0) {
                for (const l of navigator.languages) {
                    const code = String(l).toLowerCase().split('-')[0].split('_')[0];
                    if (SUPPORTED_LANGS.includes(code)) return code;
                }
            }

            // 4. navigator.language
            if (navigator.language) {
                const code = String(navigator.language).toLowerCase().split('-')[0].split('_')[0];
                if (SUPPORTED_LANGS.includes(code)) return code;
            }
        } catch (e) {
            console.warn('[i18n] Error detecting language:', e);
        }
        // Universal fallback for all other languages
        return 'en';
    }

    function t(key, params = {}) {
        const langPack = TRANSLATIONS[currentLang] || TRANSLATIONS['en'] || TRANSLATIONS['tr'];
        let text = langPack[key];

        if (text === undefined) {
            const fallbackPack = TRANSLATIONS['en'] || TRANSLATIONS['tr'];
            text = fallbackPack[key];
        }

        if (text === undefined) {
            return key;
        }

        if (typeof text === 'string' && params && typeof params === 'object') {
            for (const [pKey, pVal] of Object.entries(params)) {
                text = text.replace(new RegExp(`\\{${pKey}\\}`, 'g'), pVal);
            }
        }

        return text;
    }

    function applyDOM(root = document) {
        if (!root) return;

        // 1. Text elements: data-i18n="key"
        const textElements = root.querySelectorAll('[data-i18n]');
        textElements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (!key) return;
            const translated = t(key);
            if (translated && translated !== key) {
                el.textContent = translated;
            }
        });

        // 2. HTML elements: data-i18n-html="key"
        const htmlElements = root.querySelectorAll('[data-i18n-html]');
        htmlElements.forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            if (!key) return;
            const translated = t(key);
            if (translated && translated !== key) {
                el.innerHTML = translated;
            }
        });

        // 3. Placeholders: data-i18n-placeholder="key"
        const placeholderElements = root.querySelectorAll('[data-i18n-placeholder]');
        placeholderElements.forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (!key) return;
            const translated = t(key);
            if (translated && translated !== key) {
                el.setAttribute('placeholder', translated);
            }
        });

        // 4. Tooltip / title: data-i18n-title="key"
        const titleElements = root.querySelectorAll('[data-i18n-title]');
        titleElements.forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            if (!key) return;
            const translated = t(key);
            if (translated && translated !== key) {
                el.setAttribute('title', translated);
            }
        });
    }

    function init() {
        currentLang = detectDeviceLanguage();
        if (document.documentElement) {
            document.documentElement.lang = currentLang;
        }
        applyDOM(document);
    }

    function setLanguage(langCode) {
        const normalized = String(langCode || '').toLowerCase().split('-')[0].split('_')[0];
        if (SUPPORTED_LANGS.includes(normalized)) {
            currentLang = normalized;
            try {
                localStorage.setItem('gridoria_user_language', normalized);
            } catch (e) {}
            if (document.documentElement) {
                document.documentElement.lang = currentLang;
            }
            applyDOM(document);
            if (window.game) {
                if (typeof window.game.updateMainMenuStats === 'function') window.game.updateMainMenuStats();
                if (typeof window.game.updateRandomBrainQuote === 'function') window.game.updateRandomBrainQuote();
                if (typeof window.game.renderMetaProgress === 'function') window.game.renderMetaProgress();
                if (typeof window.game.applyProductPrices === 'function') window.game.applyProductPrices(window.cachedStorePrices);
                if (typeof window.game.updateCustomBgCardPreview === 'function') window.game.updateCustomBgCardPreview();
                if (typeof window.game.updateBgCardsUI === 'function') window.game.updateBgCardsUI();
                if (typeof window.game.updatePaletteCardsUI === 'function') window.game.updatePaletteCardsUI();
                if (typeof window.game.updateSettingsTogglesUI === 'function') window.game.updateSettingsTogglesUI();
                if (typeof window.game.updateLeaderboardDisplay === 'function') window.game.updateLeaderboardDisplay();
                if (typeof window.game.updateProfileModalStats === 'function') window.game.updateProfileModalStats();
                if (typeof window.game.updateExtraSettingsUI === 'function') window.game.updateExtraSettingsUI();
                if (typeof window.game.updateWeeklyCountdown === 'function') window.game.updateWeeklyCountdown();
                if (typeof window.game.renderDailyRewardsUI === 'function') window.game.renderDailyRewardsUI();
                if (typeof window.powerups !== 'undefined' && typeof window.powerups.updateFreeBadges === 'function') window.powerups.updateFreeBadges();
            }
        }
    }

    function getQuotes() {
        const langPack = TRANSLATIONS[currentLang] || TRANSLATIONS['en'] || TRANSLATIONS['tr'];
        return langPack.quotes || TRANSLATIONS['en'].quotes;
    }

    // Expose global window.i18n
    window.i18n = {
        SUPPORTED_LANGS,
        init,
        t,
        applyDOM,
        getLang: () => currentLang,
        getLocale: () => currentLang === 'tr' ? 'tr-TR' : (currentLang === 'es' ? 'es-ES' : (currentLang === 'de' ? 'de-DE' : (currentLang === 'fr' ? 'fr-FR' : (currentLang === 'pt' ? 'pt-BR' : (currentLang === 'it' ? 'it-IT' : (currentLang === 'ru' ? 'ru-RU' : 'en-US')))))),
        setLanguage,
        getQuotes
    };

    // Auto run on DOMContentLoaded or immediate if already ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
