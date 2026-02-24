import { lang as en } from "./en.js";
import { lang as fr } from "./fr.js";

let currentLang = en;

export function setLanguage(code) {
    if (code === "fr") currentLang = fr;
    else currentLang = en;
}

export function getLang() {
    return currentLang;
}
