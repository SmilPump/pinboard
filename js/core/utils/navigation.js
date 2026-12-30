const HOME_PAGE = "index.html";
const LOGIN_PAGE = "login.html";
const RETURN_PARAM = "return";


const SAFE_RETURN_PATTERN = /^[A-Za-z0-9_-]+\.html(\?[^#\\]*)?$/;

// Адрес страницы входа; текущая страница сохраняется для возврата после входа
export function buildLoginUrl() {
  const currentPage = location.pathname.split("/").pop() || HOME_PAGE;
  return `${LOGIN_PAGE}?${RETURN_PARAM}=${encodeURIComponent(currentPage + location.search)}`;
}

// после входа
export function getReturnUrl() {
  const target = new URLSearchParams(location.search).get(RETURN_PARAM);
  return target && SAFE_RETURN_PATTERN.test(target) ? target : HOME_PAGE;
}
