// 直接用 TS 操作网页（Vite 自动编译，自动刷新）
const app = document.querySelector<HTMLDivElement>('#app')!

// 往网页里写内容
app.innerHTML = `
  <h1>你觉得你能杀死我？</h1>
  <p>倒车请注意，倒车请注意</p>
`

// TS 类型语法正常用
const message: string = ""
console.log(message)