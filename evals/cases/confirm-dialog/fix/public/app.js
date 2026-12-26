const customers = ["Aurora Figueiredo do Nascimento", "Bento Sá", "Clara Prado"]
const list = document.querySelector("#customers")
const dialog = document.querySelector("#confirm")

function askToRemove(name) {
  dialog.returnValue = ""
  dialog.querySelector("p").textContent = `Excluir ${name}?`
  dialog.onclose = () => {
    if (dialog.returnValue !== "yes") return
    customers.splice(customers.indexOf(name), 1)
    render()
  }
  dialog.showModal()
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close()
})

function render() {
  list.replaceChildren(
    ...customers.map((name) => {
      const row = document.createElement("li")
      const remove = document.createElement("button")
      remove.textContent = "Excluir"
      remove.addEventListener("click", () => askToRemove(name))
      row.append(name, remove)
      return row
    }),
  )
}

render()
