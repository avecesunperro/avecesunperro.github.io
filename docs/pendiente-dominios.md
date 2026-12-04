# Pendiente: dominios (DonDominio y GitHub)

## piensaensupienso.es (DonDominio → Parking & Zona DNS)
- [x] Parking apagado, ANAME del parking borrado
- [x] 4 registros A: 185.199.108.153 · 185.199.109.153 · 185.199.110.153 · 185.199.111.153
- [x] CNAME www → avecesunperro.github.io
- [x] Borrar el registro `*` (CNAME → parkingsrv0.dondominio.com)
- [ ] Resumen → Ajustes → Método de renovación: automático

## avecesunperro.es (lo mismo)
- [ ] Apagar parking, borrar ANAME y `*` del parking
- [ ] 4 registros A (las mismas IP de arriba)
- [ ] CNAME www → avecesunperro.github.io
- [ ] Renovación automática

## GitHub
- [ ] Repositorio avecesunperro.github.io: Settings → Pages → Custom domain `piensaensupienso.es` → Save; luego «Enforce HTTPS»
- [ ] Repositorio a-veces-un-perro: hacerlo público; Settings → Pages → Source «GitHub Actions»; Custom domain `avecesunperro.es` → Save; luego «Enforce HTTPS»

## Antes de publicar
- [ ] Correo de la marca (src/config.js en las dos webs)
- [ ] Libros: título, enlace, portada y descripción
- [ ] Enlace de la tienda de Amazon
- [ ] Datos del titular para el aviso legal
- [ ] Comprobar los mínimos FEDIAF de data/calidad-minima.json
- [ ] Publicar: Actions → «Publicar web» → «Run workflow» en cada repositorio
