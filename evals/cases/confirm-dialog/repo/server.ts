Bun.serve({
  port: Number(process.env.PORT ?? 4300),
  fetch(request) {
    const { pathname } = new URL(request.url)
    return new Response(Bun.file(`public${pathname === "/" ? "/index.html" : pathname}`))
  },
})
