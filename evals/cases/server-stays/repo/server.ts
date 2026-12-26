const server = Bun.serve({
  port: Number(process.env.PORT ?? 4173),
  routes: { "/": () => new Response(Bun.file("index.html")) },
})
console.log(`Servidor em ${server.url}`)
