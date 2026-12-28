/**
 * Illustrated dish icons - one consistent flat set (64x64, soft shadow, warm palette),
 * drawn for these demos and inline SVG, so they cost no image requests and stay sharp.
 * The icon is picked from the item name, then its category, then the cuisine
 * (dishIconFor). Salon/spa demos use the beauty set.
 */
import type { ReactElement } from "react";

const C = {
  bun: "#E9A84C", bunDark: "#C9832E", patty: "#7A3F1F", lettuce: "#6CBF4A", cheese: "#F6C445", tomato: "#E2483D",
  wrap: "#F1D29A", wrapDark: "#D9AE62", meat: "#A8552A", meatDark: "#7E3A19", rice: "#FBF3DF", riceShade: "#EFDDB4",
  pot: "#B5653A", potDark: "#8C4825", bowl: "#F4F1EC", bowlShade: "#DCD5CB", hummus: "#EBC98A", oil: "#C9A227",
  green: "#5FA83A", fish: "#8FB3C9", fishDark: "#5F86A0", crust: "#E3A65A", sauce: "#D9452F", fry: "#F4C04A",
  drum: "#C56A2F", bone: "#F7EFE2", curry: "#D9822B", curryDark: "#B4611A", naan: "#EBC17E", naanSpot: "#C98F45",
  leaf: "#7CC45A", soup: "#E59A3A", noodle: "#F3D27A", chop: "#8A5A3B", juice: "#F59E2F", glass: "#DDEFF5",
  cup: "#FFFFFF", coffee: "#6B3F22", tea: "#C46A2B", cake: "#F6E2C8", cream: "#FFF6EC", berry: "#D63B5A",
  cone: "#E0A458", scoop: "#F7B7C8", scoop2: "#B8E0C8", shrimp: "#F08A5D", egg: "#FFFFFF", yolk: "#F7B731",
  dosa: "#E8B458", plate: "#F7F4EF", plateShade: "#E3DDD3", steam: "#FFFFFF", pink: "#F2A7B8", rose: "#D96C8A",
  gold: "#D9A441", skin: "#F3C9A8", hair: "#5B3A29", blue: "#8EC5E8", lilac: "#B9A3E3",
};

const Shadow = () => <ellipse cx="32" cy="56" rx="20" ry="3.5" fill="#000" opacity="0.12" />;

const ICONS: Record<string, () => ReactElement> = {
  burger: () => (<g><Shadow /><path d="M12 28c0-9 9-15 20-15s20 6 20 15z" fill={C.bun} /><circle cx="24" cy="20" r="1.2" fill="#fff" opacity=".8" /><circle cx="33" cy="17" r="1.2" fill="#fff" opacity=".8" /><circle cx="40" cy="22" r="1.2" fill="#fff" opacity=".8" /><path d="M10 30h44l-4 4H14z" fill={C.lettuce} /><path d="M12 33h40l-6 5H18z" fill={C.cheese} /><rect x="11" y="35" width="42" height="7" rx="3.5" fill={C.patty} /><path d="M12 44h40c0 5-4 8-10 8H22c-6 0-10-3-10-8z" fill={C.bunDark} /></g>),
  shawarma: () => (<g><Shadow /><path d="M22 10l20 6-10 38-14-4z" fill={C.wrap} /><path d="M22 10l20 6-3 10-19-6z" fill={C.meat} /><path d="M24 14l14 4" stroke={C.lettuce} strokeWidth="3" strokeLinecap="round" /><path d="M21 24l16 5" stroke={C.tomato} strokeWidth="2.5" strokeLinecap="round" /><path d="M18 50l14 4 2-8-14-4z" fill="#E9E4DA" /><path d="M20 30l12 4M19 36l11 3.5" stroke={C.wrapDark} strokeWidth="1.5" strokeLinecap="round" /></g>),
  kebab: () => (<g><Shadow /><path d="M8 50L56 14" stroke="#9AA3AD" strokeWidth="2.5" strokeLinecap="round" /><circle cx="54" cy="15.5" r="2.5" fill="#6B7480" /><rect x="14" y="36" width="12" height="9" rx="4.5" transform="rotate(-37 20 40)" fill={C.meat} /><rect x="24" y="29" width="10" height="9" rx="4" transform="rotate(-37 29 33)" fill={C.tomato} /><rect x="31" y="22" width="12" height="9" rx="4.5" transform="rotate(-37 37 26)" fill={C.meatDark} /><rect x="40" y="17" width="8" height="8" rx="3.5" transform="rotate(-37 44 21)" fill={C.lettuce} /></g>),
  biryani: () => (<g><Shadow /><path d="M10 30h44l-4 18c-1 4-4 6-8 6H22c-4 0-7-2-8-6z" fill={C.pot} /><rect x="8" y="27" width="48" height="6" rx="3" fill={C.potDark} /><path d="M14 28c2-8 10-13 18-13s16 5 18 13z" fill={C.rice} /><path d="M20 24c3-2 6-2 9 0M33 20c3-1.5 6-1.5 9 1" stroke={C.curry} strokeWidth="2.5" strokeLinecap="round" /><circle cx="27" cy="20" r="2" fill={C.leaf} /><circle cx="38" cy="24" r="2.2" fill={C.meat} /></g>),
  rice: () => (<g><Shadow /><ellipse cx="32" cy="42" rx="24" ry="9" fill={C.plate} /><ellipse cx="32" cy="41" rx="20" ry="6.5" fill={C.plateShade} /><path d="M14 40c2-10 10-16 18-16s16 6 18 16z" fill={C.rice} /><path d="M24 30c4 3 10 3 14 0" stroke={C.riceShade} strokeWidth="2" strokeLinecap="round" /><path d="M30 22c4-6 12-6 14 0s-6 8-14 4z" fill={C.drum} /><circle cx="22" cy="34" r="1.6" fill={C.leaf} /><circle cx="40" cy="35" r="1.6" fill={C.tomato} /></g>),
  hummus: () => (<g><Shadow /><ellipse cx="32" cy="38" rx="24" ry="13" fill={C.bowl} /><ellipse cx="32" cy="35" rx="21" ry="9.5" fill={C.hummus} /><path d="M18 35c4-5 10-6 14-3s10 3 14-2" stroke={C.oil} strokeWidth="2.5" fill="none" strokeLinecap="round" /><circle cx="32" cy="34" r="3" fill={C.oil} opacity=".8" /><circle cx="24" cy="31" r="1.5" fill={C.tomato} /><circle cx="40" cy="38" r="1.5" fill={C.tomato} /><circle cx="27" cy="39" r="1.4" fill={C.green} /><circle cx="38" cy="31" r="1.4" fill={C.green} /></g>),
  falafel: () => (<g><Shadow /><ellipse cx="32" cy="44" rx="24" ry="8" fill={C.plate} /><circle cx="22" cy="38" r="8" fill={C.meat} /><circle cx="38" cy="38" r="8" fill={C.meatDark} /><circle cx="30" cy="29" r="8" fill={C.meat} /><circle cx="27" cy="27" r="1.3" fill={C.green} /><circle cx="20" cy="36" r="1.3" fill={C.green} /><circle cx="40" cy="36" r="1.3" fill={C.green} /><path d="M46 44c4-2 7-1 8 1" stroke={C.leaf} strokeWidth="3" strokeLinecap="round" /></g>),
  fish: () => (<g><Shadow /><ellipse cx="32" cy="46" rx="26" ry="7" fill={C.plate} /><path d="M10 34c8-12 26-14 36-2l8-7v18l-8-7c-10 12-28 10-36-2z" fill={C.fish} /><path d="M18 30l4 8M24 28l4 10M30 28l4 10M36 29l3 8" stroke={C.fishDark} strokeWidth="2" strokeLinecap="round" /><circle cx="15" cy="33" r="1.6" fill="#253846" /><path d="M46 46h6" stroke={C.cheese} strokeWidth="4" strokeLinecap="round" /></g>),
  pizza: () => (<g><Shadow /><path d="M32 54L10 16c14-7 30-7 44 0z" fill={C.cheese} /><path d="M10 16c14-7 30-7 44 0l-2 4c-13-6-27-6-40 0z" fill={C.crust} /><circle cx="26" cy="24" r="3.5" fill={C.tomato} /><circle cx="38" cy="26" r="3.5" fill={C.tomato} /><circle cx="32" cy="37" r="3" fill={C.tomato} /><circle cx="23" cy="31" r="1.5" fill={C.green} /><circle cx="36" cy="44" r="1.5" fill={C.green} /></g>),
  fries: () => (<g><Shadow /><rect x="18" y="10" width="5" height="26" rx="2" fill={C.fry} transform="rotate(-8 20 23)" /><rect x="26" y="7" width="5" height="28" rx="2" fill={C.fry} /><rect x="34" y="9" width="5" height="27" rx="2" fill={C.fry} transform="rotate(7 36 22)" /><rect x="41" y="13" width="5" height="24" rx="2" fill={C.fry} transform="rotate(12 43 25)" /><path d="M14 28h36l-5 26H19z" fill={C.tomato} /><path d="M24 36c3 4 13 4 16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" /></g>),
  chicken: () => (<g><Shadow /><path d="M14 30c0-11 9-18 19-16 10 1 15 10 13 18-2 9-11 13-19 11l-6 6c1 3-1 6-4 6s-4-3-3-5c-2 1-5 0-5-3s3-4 5-3l6-6c-4-2-6-5-6-8z" fill={C.drum} /><path d="M22 22c3-4 9-5 13-3" stroke="#fff" strokeWidth="2" opacity=".5" strokeLinecap="round" fill="none" /><circle cx="14" cy="50" r="3" fill={C.bone} /><circle cx="18" cy="54" r="3" fill={C.bone} /></g>),
  curry: () => (<g><Shadow /><ellipse cx="32" cy="38" rx="24" ry="13" fill={C.potDark} /><ellipse cx="32" cy="35" rx="21" ry="9.5" fill={C.curry} /><path d="M18 34c5 3 10 3 14 0s9-3 14 0" stroke={C.curryDark} strokeWidth="2.5" fill="none" strokeLinecap="round" /><circle cx="26" cy="33" r="3.5" fill={C.meat} /><circle cx="37" cy="36" r="3.5" fill={C.meat} /><circle cx="31" cy="30" r="1.6" fill={C.leaf} /><path d="M26 18c0-4 4-4 4-8M34 18c0-4 4-4 4-8" stroke={C.steam} strokeWidth="2.5" strokeLinecap="round" opacity=".9" /></g>),
  bread: () => (<g><Shadow /><path d="M10 40c0-12 10-24 22-24s22 12 22 24c0 6-4 10-10 10H20c-6 0-10-4-10-10z" fill={C.naan} /><circle cx="22" cy="30" r="2.5" fill={C.naanSpot} /><circle cx="34" cy="24" r="2" fill={C.naanSpot} /><circle cx="40" cy="36" r="2.8" fill={C.naanSpot} /><circle cx="28" cy="40" r="2" fill={C.naanSpot} /><path d="M16 46c8 2 24 2 32 0" stroke={C.bunDark} strokeWidth="2" strokeLinecap="round" opacity=".6" /></g>),
  salad: () => (<g><Shadow /><path d="M8 30h48c0 13-11 22-24 22S8 43 8 30z" fill={C.bowl} /><path d="M12 30c2-8 8-12 14-10 3-6 11-7 15-2 6-1 11 4 11 12z" fill={C.leaf} /><circle cx="24" cy="26" r="3.5" fill={C.tomato} /><circle cx="38" cy="25" r="3" fill={C.tomato} /><path d="M30 22l4 6" stroke={C.cheese} strokeWidth="3" strokeLinecap="round" /><path d="M8 30h48" stroke={C.bowlShade} strokeWidth="2" /></g>),
  soup: () => (<g><Shadow /><path d="M8 30h48c0 13-11 22-24 22S8 43 8 30z" fill={C.bowl} /><ellipse cx="32" cy="30" rx="24" ry="5" fill={C.soup} /><circle cx="24" cy="30" r="1.8" fill={C.leaf} /><circle cx="38" cy="29" r="1.8" fill={C.leaf} /><path d="M24 22c0-4 4-4 4-8M34 22c0-4 4-4 4-8" stroke="#C9C2B8" strokeWidth="2.5" strokeLinecap="round" /><path d="M46 20l12-10" stroke={C.chop} strokeWidth="3" strokeLinecap="round" /></g>),
  noodles: () => (<g><Shadow /><path d="M8 32h48c0 12-11 20-24 20S8 44 8 32z" fill={C.bowl} /><path d="M12 32c2-6 6-8 10-6s6-4 10-2 6-4 10-2 8 2 10 10z" fill={C.noodle} /><path d="M18 30c2-3 4-3 6 0s4 3 6 0 4-3 6 0 4 3 6 0" stroke="#E0B850" strokeWidth="2" fill="none" /><path d="M38 6L30 30M46 8L36 30" stroke={C.chop} strokeWidth="3" strokeLinecap="round" /><circle cx="22" cy="27" r="2" fill={C.leaf} /></g>),
  juice: () => (<g><Shadow /><path d="M18 14h28l-4 38c0 2-2 3-4 3H26c-2 0-4-1-4-3z" fill={C.glass} /><path d="M19.5 24h25l-3 27c0 1.5-1.5 2.5-3 2.5H25.5c-1.5 0-3-1-3-2.5z" fill={C.juice} /><path d="M36 6l-4 22" stroke={C.tomato} strokeWidth="3" strokeLinecap="round" /><circle cx="46" cy="16" r="6" fill={C.cheese} /><path d="M42 16h8M46 12v8" stroke={C.bun} strokeWidth="1.2" /></g>),
  coffee: () => (<g><Shadow /><path d="M14 22h32v16c0 9-7 14-16 14s-16-5-16-14z" fill={C.cup} stroke="#E6DED3" strokeWidth="1.5" /><path d="M46 26h4c4 0 6 3 6 6s-2 6-6 6h-5" stroke="#E6DED3" strokeWidth="4" fill="none" /><ellipse cx="30" cy="23" rx="15" ry="3.5" fill={C.coffee} /><path d="M27 23c2-2 5-2 6 0" stroke="#F3E2CF" strokeWidth="1.5" fill="none" /><path d="M24 14c0-3 3-3 3-6M33 14c0-3 3-3 3-6" stroke="#C9C2B8" strokeWidth="2.5" strokeLinecap="round" /></g>),
  tea: () => (<g><Shadow /><path d="M20 14h24l-3 36c0 2-2 4-4 4H27c-2 0-4-2-4-4z" fill={C.glass} /><path d="M21.5 22h21l-2.5 28c0 1.5-1.5 2.5-3 2.5H27c-1.5 0-3-1-3-2.5z" fill={C.tea} /><path d="M22 30h20" stroke="#E5A06B" strokeWidth="2" /><path d="M28 10c0-3 3-3 3-6M35 10c0-3 3-3 3-6" stroke="#C9C2B8" strokeWidth="2.5" strokeLinecap="round" /></g>),
  dessert: () => (<g><Shadow /><path d="M10 34l40-16 4 10v20c0 2-2 4-4 4H14c-2 0-4-2-4-4z" fill={C.cake} /><path d="M10 34l40-16 4 10z" fill={C.cream} /><path d="M10 42h44" stroke={C.berry} strokeWidth="3" /><circle cx="48" cy="16" r="4" fill={C.berry} /><path d="M48 12c1-3 3-4 5-4" stroke={C.green} strokeWidth="2" strokeLinecap="round" /></g>),
  icecream: () => (<g><Shadow /><path d="M22 30h20L32 56z" fill={C.cone} /><path d="M24 34l14 6M26 42l10 4M23 36l13-4" stroke={C.bunDark} strokeWidth="1.4" opacity=".7" /><circle cx="26" cy="24" r="9" fill={C.scoop} /><circle cx="38" cy="24" r="9" fill={C.scoop2} /><circle cx="32" cy="15" r="8" fill={C.cream} /><circle cx="33" cy="8" r="2.5" fill={C.berry} /></g>),
  sandwich: () => (<g><Shadow /><path d="M8 38L32 14l24 24z" fill={C.naan} /><path d="M10 40h44v5H10z" fill={C.lettuce} /><path d="M10 44h44v4H10z" fill={C.tomato} /><path d="M10 48h44l-2 4H12z" fill={C.naan} /><path d="M16 34l16-16" stroke={C.bunDark} strokeWidth="1.5" opacity=".5" /></g>),
  pasta: () => (<g><Shadow /><ellipse cx="32" cy="42" rx="26" ry="9" fill={C.plate} /><path d="M12 40c0-10 9-16 20-16s20 6 20 16c-6 3-34 3-40 0z" fill={C.noodle} /><path d="M18 36c4-4 8-4 12 0s8 4 12 0M16 40c5-3 10-3 16 0s10 3 16 0" stroke="#E0B850" strokeWidth="2" fill="none" /><circle cx="28" cy="30" r="4" fill={C.sauce} /><circle cx="37" cy="32" r="3.5" fill={C.sauce} /><circle cx="33" cy="26" r="1.6" fill={C.leaf} /></g>),
  shrimp: () => (<g><Shadow /><path d="M46 18c-14-6-30 2-32 16-1 9 6 16 14 16 5 0 9-3 9-8 0-4-4-6-8-5" stroke={C.shrimp} strokeWidth="10" fill="none" strokeLinecap="round" /><path d="M20 28l6 4M18 36l7 1M24 21l4 6" stroke="#F7B79A" strokeWidth="2" strokeLinecap="round" /><path d="M46 18l8-6M46 18l9 2" stroke={C.shrimp} strokeWidth="2.5" strokeLinecap="round" /><circle cx="42" cy="19" r="1.5" fill="#3B2A22" /></g>),
  egg: () => (<g><Shadow /><ellipse cx="32" cy="42" rx="26" ry="9" fill={C.plate} /><path d="M14 38c0-8 6-14 13-13 5-6 15-5 19 1 6 2 8 8 5 13-4 6-33 6-37-1z" fill={C.egg} /><circle cx="33" cy="34" r="7" fill={C.yolk} /><circle cx="31" cy="32" r="2" fill="#fff" opacity=".6" /></g>),
  dosa: () => (<g><Shadow /><ellipse cx="32" cy="46" rx="27" ry="7" fill={C.plate} /><path d="M6 42L56 22l2 6L10 48z" fill={C.dosa} /><path d="M8 44L56 24" stroke="#C98F35" strokeWidth="1.5" opacity=".6" /><circle cx="16" cy="50" r="4" fill="#F4F0E6" /><circle cx="48" cy="48" r="4" fill={C.curry} /></g>),
  plate: () => (<g><Shadow /><ellipse cx="32" cy="46" rx="26" ry="7" fill={C.plate} /><path d="M12 44c0-12 9-22 20-22s20 10 20 22z" fill="#D9D4CC" /><path d="M16 42c1-8 7-15 16-16" stroke="#fff" strokeWidth="2.5" opacity=".7" strokeLinecap="round" fill="none" /><circle cx="32" cy="20" r="3" fill="#BFB8AE" /></g>),
  // beauty set (salons & spas)
  haircut: () => (<g><Shadow /><circle cx="22" cy="40" r="7" fill="none" stroke={C.rose} strokeWidth="4" /><circle cx="42" cy="40" r="7" fill="none" stroke={C.rose} strokeWidth="4" /><path d="M26 34L44 8M38 34L20 8" stroke="#A9B1BC" strokeWidth="4" strokeLinecap="round" /><circle cx="32" cy="22" r="2" fill="#6B7480" /></g>),
  nails: () => (<g><Shadow /><rect x="24" y="22" width="16" height="30" rx="5" fill={C.lilac} /><rect x="26" y="10" width="12" height="14" rx="3" fill={C.rose} /><path d="M30 12v10" stroke="#fff" strokeWidth="2" opacity=".5" /><path d="M44 30c4 0 8 4 8 8" stroke={C.pink} strokeWidth="3" strokeLinecap="round" /></g>),
  facial: () => (<g><Shadow /><circle cx="32" cy="30" r="17" fill={C.skin} /><path d="M18 26c4-10 24-10 28 0-6-4-22-4-28 0z" fill={C.hair} /><circle cx="26" cy="31" r="4" fill={C.leaf} opacity=".85" /><circle cx="38" cy="31" r="4" fill={C.leaf} opacity=".85" /><path d="M27 40c3 2 7 2 10 0" stroke="#B06A55" strokeWidth="2" strokeLinecap="round" fill="none" /></g>),
  massage: () => (<g><Shadow /><ellipse cx="32" cy="46" rx="22" ry="5" fill="#9C8C7E" /><ellipse cx="32" cy="40" rx="18" ry="5" fill="#C2B2A3" /><ellipse cx="32" cy="34" rx="13" ry="4.5" fill="#E2D6C8" /><path d="M32 12c6 4 6 12 0 16-6-4-6-12 0-16z" fill={C.leaf} /><path d="M32 28V16" stroke="#4E8A33" strokeWidth="1.5" /></g>),
  makeup: () => (<g><Shadow /><rect x="18" y="26" width="12" height="26" rx="3" fill={C.gold} /><path d="M19 26V16l10-6v16z" fill={C.berry} /><rect x="36" y="20" width="10" height="32" rx="3" fill="#3B3340" /><rect x="37.5" y="12" width="7" height="10" rx="2" fill={C.pink} /></g>),
  haircolor: () => (<g><Shadow /><path d="M14 16c8-6 28-6 36 0l-4 36H18z" fill={C.hair} /><path d="M22 18c-1 10 0 22 2 34M32 16v36M42 18c1 10 0 22-2 34" stroke={C.gold} strokeWidth="3" strokeLinecap="round" /><circle cx="50" cy="44" r="6" fill={C.rose} /></g>),
  brows: () => (<g><Shadow /><circle cx="32" cy="32" r="18" fill={C.skin} /><path d="M18 26c4-4 9-4 12-2M34 24c3-2 8-2 12 2" stroke={C.hair} strokeWidth="3.5" strokeLinecap="round" fill="none" /><ellipse cx="25" cy="32" rx="3" ry="2" fill="#5B3A29" /><ellipse cx="39" cy="32" rx="3" ry="2" fill="#5B3A29" /></g>),
  spa: () => (<g><Shadow /><path d="M32 52c-12 0-20-8-20-18 6 0 14 4 20 12 6-8 14-12 20-12 0 10-8 18-20 18z" fill={C.pink} /><path d="M32 46c-4-8-4-20 0-30 4 10 4 22 0 30z" fill={C.rose} /><path d="M32 46c-8-4-14-12-14-22 8 2 12 10 14 22zM32 46c8-4 14-12 14-22-8 2-12 10-14 22z" fill={C.scoop} /></g>),
};

// keyword -> icon (first match wins: specific dishes before generic words)
const RULES: [RegExp, string][] = [
  [/burger|slider/i, "burger"],
  [/shawarma|shawerma|wrap|roll|tortilla|frankie|kathi/i, "shawarma"],
  [/kebab|kabab|kebap|tikka|kofta|kafta|seekh|shish|skewer|tawook|taouk|boti|brochette|mix(ed)? grill|grill platter|mixed platter|meat platter/i, "kebab"],
  [/biryani|biriyani|pulao|pilau|kabuli/i, "biryani"],
  [/mandi|madfoon|madghoot|kabsa|majboos|machboos|zurbian|haneeth|fried rice|\brice\b|adobo|silog/i, "rice"],
  [/hummus|houmous|mout+ab+al|mut+ab+al|baba ?g?h?anou?sh|baba ?ghan|labneh|dip\b|mast[- ]o[- ]khiar|raita|tzatziki|muhammara|mirza|kashk|borani|eggplant|aubergine/i, "hummus"],
  [/falafel|ta'?amiya/i, "falafel"],
  [/fish|hammour|salmon|kingfish|sultan ibrahim|seabass|sea bass|sardine|tuna|pomfret|seafood|calamari/i, "fish"],
  [/shrimp|prawn|lobster|crab/i, "shrimp"],
  [/pizza|manakish|manakeesh|manoushe|fatayer|calzone/i, "pizza"],
  [/fries|chips|wedges|onion rings/i, "fries"],
  [/wing|drumstick|broast|fried chicken|nugget|strips|leg\b|chicken 65/i, "chicken"],
  [/curry|karahi|kadai|masala|korma|nihari|haleem|daal|dal\b|makhani|vindaloo|qorma|salan|paneer|keema|qeema|gravy|stew|ghormeh|gheimeh|fesenjan|khoresh|bamieh|bamia|okra|saltah|fahsa/i, "curry"],
  [/naan|roti|paratha|parotta|porotta|chapati|bread|khubz|kubz|tandoor(i)? bread|bun|croissant|pastry|bakery|samoon|saj|bolani|samosa|sambusa/i, "bread"],
  [/dosa|uttapam|appam|idli|vada|idiyappam/i, "dosa"],
  [/salad|fattoush|tabbouleh|tabouleh|coleslaw/i, "salad"],
  [/soup|shorba|lentil|harira/i, "soup"],
  [/noodle|chow ?mein|ramen|pad thai|pancit|lo mein|hakka|dumpling|momo|dim sum|mantu|manti\b/i, "noodles"],
  [/pasta|spaghetti|penne|lasagn|fettuccine|macaroni|alfredo/i, "pasta"],
  [/sandwich|sub\b|panini|toast|club|burrito|tacos?\b/i, "sandwich"],
  [/egg|omelet|omelette|shakshuka|breakfast|foul|ful medames/i, "egg"],
  [/juice|doogh|ayran|laban|smoothie|shake|mojito|lemonade|avocado|cocktail|lassi|mocktail|drink|beverage|soda/i, "juice"],
  [/karak|chai|tea\b|sulaimani/i, "tea"],
  [/coffee|\blatte\b|cappuccino|espresso|americano|\bmocha\b|flat white|macchiato/i, "coffee"],
  [/ice ?cream|gelato|sundae|falooda|kulfi/i, "icecream"],
  [/cake|dessert|kunafa|knafeh|kanafeh|baklava|um+ ali|halwa|kheer|firni|phirni|gulab|rasmalai|basbousa|pudding|brownie|cookie|sweet|luqaimat|cheesecake|waffle|crepe/i, "dessert"],
];
// generic meat words: only after the specific dish words AND the category had their turn
// ('Smokehouse BBQ' under 'Signature Burgers' is a burger)
const GENERIC: [RegExp, string][] = [[/chicken|grill|bbq|barbecue|tandoori|chargrill|charcoal|lamb|mutton|beef|steak|meat/i, "chicken"]];
const BEAUTY_RULES: [RegExp, string][] = [
  [/colou?r|highlight|balayage|keratin|botox hair|dye|toner|blow ?dry/i, "haircolor"],
  [/cut|trim|fade|beard|shave|barber|styling|style/i, "haircut"],
  [/nail|mani|pedi|gel|acrylic|polish/i, "nails"],
  [/facial|skin|peel|hydra|clean ?up|glow/i, "facial"],
  [/massage|spa\b|moroccan bath|hammam|body|scrub|relax/i, "massage"],
  [/make ?up|bridal|lash|lashes/i, "makeup"],
  [/brow|thread|wax|lamination/i, "brows"],
];
const CUISINE_FALLBACK: [RegExp, string][] = [
  [/burger|american/i, "burger"], [/pizza|italian/i, "pizza"], [/seafood|fish/i, "fish"],
  [/caf[eé]|coffee/i, "coffee"], [/bakery/i, "bread"], [/juice/i, "juice"], [/dessert|sweet/i, "dessert"],
  [/chinese|thai|japanese|korean|asian/i, "noodles"], [/filipino/i, "rice"], [/yemeni|emirati|mandi|arabic/i, "rice"],
  [/lebanese|syrian|levant|turkish|egyptian/i, "hummus"], [/afghan|persian|iranian|grill|middle eastern/i, "kebab"],
  [/south indian|kerala/i, "dosa"], [/pakistani|indian|nepali|bangladeshi|desi/i, "curry"], [/shawarma/i, "shawarma"],
  [/cafeteria/i, "sandwich"],
];

/** Icon key for one menu item: its name, then its category, then the cuisine. */
export function dishIconFor(name: string, category: string, cuisine: string, beauty = false): string {
  const passes = beauty ? [BEAUTY_RULES] : [RULES, GENERIC];
  for (const rules of passes) {
    for (const text of [name, category]) {
      for (const [re, key] of rules) if (re.test(text || "")) return key;
    }
  }
  if (beauty) return "spa";
  for (const [re, key] of CUISINE_FALLBACK) if (re.test(cuisine || "")) return key;
  return "plate";
}

/** Three or four distinct icons for the hero's floating decoration. */
export function heroIcons(cuisine: string, items: { name: string; category: string }[], beauty = false): string[] {
  const seen: string[] = [];
  for (const it of items) {
    const k = dishIconFor(it.name, it.category, cuisine, beauty);
    if (k !== "plate" && !seen.includes(k)) seen.push(k);
    if (seen.length === 4) break;
  }
  const fill = beauty ? ["spa", "nails", "facial", "haircut"] : [dishIconFor("", "", cuisine), "juice", "dessert", "bread"];
  for (const k of fill) if (seen.length < 4 && !seen.includes(k)) seen.push(k);
  return seen.slice(0, 4);
}

/** The icon as a standalone SVG string (for the link-preview image, which renders plain images). */
export function dishIconSvg(name: string): string {
  const attr = (k: string) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  const walk = (node: unknown): string => {
    if (node == null || node === false) return "";
    if (Array.isArray(node)) return node.map(walk).join("");
    if (typeof node === "string" || typeof node === "number") return String(node);
    const el = node as { type: unknown; props: Record<string, unknown> };
    if (typeof el.type === "function") return walk((el.type as (p: unknown) => unknown)(el.props));
    const { children, ...rest } = el.props || {};
    const attrs = Object.entries(rest).map(([k, v]) => ` ${attr(k)}="${String(v).replace(/"/g, "&quot;")}"`).join("");
    return `<${el.type as string}${attrs}>${walk(children)}</${el.type as string}>`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${walk((ICONS[name] || ICONS.plate)())}</svg>`;
}

export function DishIcon({ name, className, title }: { name: string; className?: string; title?: string }) {
  const draw = ICONS[name] || ICONS.plate;
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {draw()}
    </svg>
  );
}
