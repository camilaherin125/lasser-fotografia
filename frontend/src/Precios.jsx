import "./Precios.css";

const paquetes = [
  {
    nombre: "Paquete de 72 fotografías",
    precio: "1.100",
    incluye: [
      "72 fotos digitales de 10 × 15 con marco personalizado",
      "1 álbum para tus fotos",
      "Índice del evento",
      "CD con las fotografías elegidas",
    ],
  },
  {
    nombre: "Paquete de 100 fotografías",
    precio: "1.500",
    incluye: [
      "100 fotos digitales de 10 × 15 con marco personalizado",
      "1 álbum para tus fotos",
      "1 ampliación de 30 × 45 en lámina",
      "1 ampliación de 20 × 30 en lámina",
      "Índice del evento",
      "CD con las fotografías elegidas",
    ],
  },
  {
    nombre: "Paquete de 150 fotografías",
    precio: "2.100",
    incluye: [
      "150 fotos digitales de 10 × 15 con marco personalizado",
      "1 álbum para tus fotos",
      "1 ampliación de 30 × 45 enmarcada",
      "1 ampliación de 30 × 45 en lámina",
      "1 ampliación de 20 × 30 en lámina",
      "2 portarretratos de 15 × 21 con fotos",
      "Índice del evento",
      "CD con las fotografías elegidas",
    ],
  },
  {
    nombre: "Paquete de 200 fotografías",
    precio: "2.600",
    incluye: [
      "200 fotos digitales de 10 × 15 con marco personalizado",
      "1 álbum para tus fotos",
      "1 ampliación de 30 × 45 enmarcada",
      "1 ampliación de 30 × 60 en lámina",
      "1 ampliación de 45 × 45 en lámina",
      "2 portarretratos de 15 × 21 con fotos",
      "Índice del evento",
      "CD con las fotografías elegidas",
    ],
  },
];

const whatsapp = (mensaje) => {
  window.open(
    `https://wa.me/74609548?text=${encodeURIComponent(mensaje)}`,
    "_blank"
  );
};

export default function Precios() {
  return (
    <section className="precios-lasser" id="paquetes">
      <div className="precios-contenedor">

        <div className="precios-encabezado">
          <span className="precios-etiqueta">FOTO LASSER</span>
          <h2>Paquetes fotográficos</h2>
          <p>
            Conservá tus mejores momentos con nuestros paquetes
            de fotografía y recuerdos especiales.
          </p>
        </div>

        <div className="paquetes-grid">
          {paquetes.map((paquete) => (
            <article className="paquete-card" key={paquete.nombre}>
              <div className="paquete-icono">✦</div>

              <h3>{paquete.nombre}</h3>

              <div className="paquete-precio">
                <span>Bs</span> {paquete.precio}
              </div>

              <div className="paquete-linea"></div>

              <ul>
                {paquete.incluye.map((item, index) => (
                  <li key={index}>
                    <span>✓</span>
                    {item}
                  </li>
                ))}
              </ul>

              <button
                className="paquete-boton"
                onClick={() =>
                  whatsapp(
                    `Hola, quiero consultar por el ${paquete.nombre} de Bs ${paquete.precio}.`
                  )
                }
              >
                Consultar por WhatsApp
              </button>
            </article>
          ))}
        </div>

        <div className="filmacion-card">
          <div>
            <span>Servicio adicional</span>
            <h3>Filmación de eventos</h3>
            <p>Agregá filmación a tu paquete fotográfico.</p>
          </div>

          <div className="filmacion-precio">Bs 1.500</div>

          <button
            onClick={() =>
              whatsapp("Hola, quiero consultar por el servicio de filmación adicional.")
            }
          >
            Consultar
          </button>
        </div>

        <div className="impresiones-seccion" id="fotografias-impresas">
          <div className="precios-encabezado">
            <span className="precios-etiqueta">TUS RECUERDOS EN PAPEL</span>
            <h2>Fotografías impresas</h2>
            <p>
              Elegí el tamaño y la cantidad de fotografías que necesitás.
            </p>
          </div>

          <div className="impresiones-grid">
            <div className="impresion-card">
              <h3>Fotografías 10 × 15 cm</h3>
              <p className="impresion-descripcion">
                Precio por unidad según cantidad.
              </p>

              <table>
                <thead>
                  <tr>
                    <th>Cantidad</th>
                    <th>Precio por foto</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>1 a 3 fotos</td><td>Bs 10</td></tr>
                  <tr><td>4 a 9 fotos</td><td>Bs 7</td></tr>
                  <tr><td>10 a 29 fotos</td><td>Bs 3</td></tr>
                  <tr><td>30 a 99 fotos</td><td>Bs 2,50</td></tr>
                  <tr><td>100 en adelante</td><td>Bs 2</td></tr>
                </tbody>
              </table>

              <button
                onClick={() =>
                  whatsapp("Hola, quiero consultar por fotografías impresas de 10 x 15.")
                }
              >
                Consultar precio
              </button>
            </div>

            <div className="impresion-card">
              <h3>Otros tamaños</h3>
              <p className="impresion-descripcion">
                Ampliaciones para conservar tus mejores fotografías.
              </p>

              <table>
                <thead>
                  <tr>
                    <th>Tamaño</th>
                    <th>Precio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>13 × 18 cm (1 foto)</td><td>Bs 15</td></tr>
                  <tr><td>13 × 18 cm (por cantidad)</td><td>Bs 8 c/u</td></tr>
                  <tr><td>15 × 21 cm (1 foto)</td><td>Bs 20</td></tr>
                  <tr><td>15 × 21 cm (por cantidad)</td><td>Bs 9 c/u</td></tr>
                  <tr><td>20 × 30 cm</td><td>Bs 50</td></tr>
                  <tr><td>30 × 45 cm</td><td>Bs 150</td></tr>
                </tbody>
              </table>

              <button
                onClick={() =>
                  whatsapp("Hola, quiero consultar por fotografías impresas en otros tamaños.")
                }
              >
                Consultar precio
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}