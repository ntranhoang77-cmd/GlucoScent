/**
 * Kịch bản nhỏ đặt trong <head>, chạy trước khi trang hiện ra (không chờ React).
 *
 * - `data-motion`: máy không yêu cầu "giảm chuyển động". Thiếu thuộc tính này (tắt JavaScript, trình duyệt quá cũ)
 *   thì CSS để mọi nội dung hiện sẵn.
 * - `data-scroll-js`: trình duyệt chưa gắn được hiệu ứng với thanh cuộn, hoặc là Safari (mọi iPhone, iPad): bản gốc của
 *   Safari 26 còn lỗi (bugs.webkit.org 327193, 336656, 303407). Khi đó lib/scrollEngine.ts làm thay.
 * - `data-intro`: "run" là đang chạy cảnh mở web, "skip" là người xem chạm, cuộn hoặc gõ phím nên cho tan nhanh.
 *   Bỏ qua hẳn khi mạng chậm, tiết kiệm dữ liệu, có đích đến (#), quay lại trang cũ hoặc mở ở thẻ nền.
 * - `data-instant`: mở thẳng một mục (#) hoặc bấm quay lại (layout/SiteEffects.tsx): hiện ngay đúng chỗ, không trượt dài.
 * - `data-shown`: đặt lên phần tử [data-reveal] khi cuộn tới; phần tử đã nằm phía trên màn hình thì hiện luôn ("now").
 */
export const MOTION_BOOT = `(function(){var d=document,h=d.documentElement;try{
if(matchMedia("(prefers-reduced-motion: reduce)").matches||!window.IntersectionObserver)return;
h.setAttribute("data-motion","");
var s=function(x){return!!(window.CSS&&CSS.supports&&CSS.supports(x))};
if(!s("animation-timeline: view()")||s("font: -apple-system-body"))h.setAttribute("data-scroll-js","");
if(location.hash){h.setAttribute("data-instant","");addEventListener("load",function(){setTimeout(function(){h.removeAttribute("data-instant")},1200)},{once:true})}
var c=navigator.connection||{},e=performance.getEntriesByType("navigation")[0];
if(!location.hash&&!c.saveData&&!/2g/.test(c.effectiveType||"")&&performance.now()<2500&&d.visibilityState==="visible"&&!(e&&e.type==="back_forward")){
var k=["pointerdown","wheel","touchmove","keydown"],off=function(){k.forEach(function(t){removeEventListener(t,skip,true)})},
end=function(){h.removeAttribute("data-intro");off()},skip=function(){h.setAttribute("data-intro","skip");off();setTimeout(end,280)};
h.setAttribute("data-intro","run");
k.forEach(function(t){addEventListener(t,skip,{capture:true,passive:true})});
d.addEventListener("animationend",function(a){if(a.animationName==="intro-drain")setTimeout(end,1300)});
setTimeout(end,5000)}
var o=new IntersectionObserver(function(l){l.forEach(function(i){var t=i.target,up=i.boundingClientRect.bottom<0;if(i.isIntersecting||up){t.hasAttribute("data-shown")||t.setAttribute("data-shown",up&&!i.isIntersecting?"now":"");o.unobserve(t)}})},{rootMargin:"0px 0px -9% 0px"}),
q=0,w=function(){q=0;d.querySelectorAll("[data-reveal]:not([data-shown])").forEach(function(n){o.observe(n)})};
new MutationObserver(function(){q||(q=requestAnimationFrame(w))}).observe(h,{childList:true,subtree:true})
}catch(_){h.removeAttribute("data-motion");h.removeAttribute("data-intro")}})()`;
