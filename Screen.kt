package com.maisie.app.ui.navigation

enum class MainTab(val route: String, val label: String) {
    HOME("home", "Home"),
    LOOKS("looks", "Looks"),
    JOURNAL("journal", "Amish Food"),
    SHOP("shop", "Add"),
    ME("me", "About")
}

object Routes {
    const val ONBOARDING = "onboarding"
    const val SIGN_IN = "sign_in"
    const val HOME = "home"
    const val LOOKS = "looks"
    const val LOOK_DETAIL = "look/{lookId}"
    const val JOURNAL = "journal"
    const val POST_DETAIL = "post/{postId}"
    const val VLOG_PLAYER = "vlog/{vlogId}"
    const val SHOP = "shop"
    const val PRODUCT_DETAIL = "product/{productId}"
    const val BAG = "bag"
    const val CHECKOUT = "checkout"
    const val ME = "me"
    const val BRAND = "brand"
    const val SAVED = "saved"
    const val ORDERS = "orders"
    const val NOTIFICATIONS = "notifications"
    const val NOTIFICATION_SETTINGS = "notification_settings"
    const val CURRENCY = "currency"
    const val WORK_WITH_ME = "work_with_me"
    const val STATIC_INFO = "info/{kind}"

    fun lookDetail(id: String) = "look/$id"
    fun postDetail(id: String) = "post/$id"
    fun vlogPlayer(id: String) = "vlog/$id"
    fun productDetail(id: String) = "product/$id"
    fun staticInfo(kind: String) = "info/$kind"
}
