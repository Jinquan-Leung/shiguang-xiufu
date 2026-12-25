// 以 <symbol> 精靈圖重用線條圖示；index.html 內已內嵌符號。
export function icon(name, className = "") {
  return `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}
