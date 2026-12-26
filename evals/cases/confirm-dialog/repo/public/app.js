const customers = ["Aurora Figueiredo do Nascimento", "Bento Sá", "Clara Prado"]
const list = document.querySelector("#customers")

function render() {
  list.replaceChildren(
    ...customers.map((name, index) => {
      const row = document.createElement("li")
      const remove = document.createElement("button")
      remove.textContent = "Excluir"
      remove.addEventListener("click", () => {
        customers.splice(index, 1)
        render()
      })
      row.append(name, remove)
      return row
    }),
  )
}

render()
