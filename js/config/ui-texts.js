// Тексты интерфейса
export const UI_TEXTS = Object.freeze({
  site: Object.freeze({
    name: "Pinboard",
  }),

  navigation: Object.freeze({
    main: "Main navigation",
    home: "Home",
    boards: "Boards",
    create: "Create",
    notifications: "Notifications",
    messages: "Messages",
    settings: "Settings",
    profile: "Profile",
  }),

  topbar: Object.freeze({
    searchPlaceholder: "Search",
    searchLabel: "Search photos",
    profileLabel: "My profile",
  }),

  actions: Object.freeze({
    save: "Save",
    saved: "Saved",
    share: "Share",
    retry: "Retry",
    cancel: "Cancel",
    close: "Close",
    more: "More options",
    linkCopied: "Link copied",
    savingSoon: "Saving photos will be available soon.",
  }),

  states: Object.freeze({
    loading: "Loading...",
    errorCodeLabel: "Error code",
  }),

  feed: Object.freeze({
    emptyTitle: "No photos yet",
    emptyHint: "Photos you add will appear here.",
  }),

  photo: Object.freeze({
    back: "Back",
    like: "Like",
    moreFromOwner: "More from this author",
    previousImage: "Previous image",
    nextImage: "Next image",
    goToImage: "Go to image",
  }),

  comments: Object.freeze({
    title: "Comments",
    countOne: "comment",
    countMany: "comments",
    empty: "No comments yet",
    placeholder: "Add a comment",
    inputLabel: "Comment text",
    post: "Post",
  }),

  auth: Object.freeze({
    logIn: "Log in",
    logOut: "Log out",
    signUp: "Sign up",
    logInTitle: "Log in to Pinboard",
    signUpTitle: "Create an account",
    email: "Email",
    username: "Username",
    password: "Password",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    accountMenu: "Account menu",
    confirmEmailNotice: "Account created. Confirm your email address, then log in.",
  }),

  validation: Object.freeze({
    emailInvalid: "Enter a valid email address.",
    passwordRequired: "Enter your password.",
    usernameLength: "Username must be {min}-{max} characters long.",
    usernameChars: "Use only letters, digits and underscores.",
    passwordLength: "Password must be at least {min} characters long.",
  }),
});
