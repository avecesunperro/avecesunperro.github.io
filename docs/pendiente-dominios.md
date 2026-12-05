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
- [x] Correo de la marca: avecesunperro@gmail.com
- [ ] Libros: título, enlace, portada y descripción
- [x] Modo sin ingresos (CON_INGRESOS = false en src/config.js de las dos webs): sin afiliados, publicidad ni formularios, así que no hace falta publicar titular, NIF ni domicilio
- [ ] Más adelante, para monetizar: CON_INGRESOS = true, datos del titular en el aviso legal y código de afiliado de Amazon
- [x] Mínimos FEDIAF comprobados con la tabla III-3a (julio de 2024)
- [ ] Publicar: Actions → «Publicar web» → «Run workflow» en cada repositorio
