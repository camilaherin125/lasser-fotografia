
import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./supabase";
import Admin from "./Admin";
import Precios from "./Precios";

const WHATSAPP_NUMBER = "74609548";

// PRODUCTOS INICIALES
const productosIniciales = [
  {
    categoria: "Personalizados",
    nombre: "Tazas personalizadas",
    descripcion:
      "Tazas con fotografías, nombres, frases y diseños especiales para regalar.",
    imagen:
      "https://www.giftsforyounow.com/images/products/211628-1-L.jpg",
  },
  {
    categoria: "Personalizados",
    nombre: "Llaveros con fotografía",
    descripcion:
      "Llaveros de acrílico transparente con marco cuadrado y una foto en su interior.",
    imagen:
      "https://www.personalisedkeyrings.ie/img/products/163/1710827828105399492665f92934ac9ce.jpg",
  },
];

// SESIONES INICIALES
const sesionesIniciales = [
  {
    categoria: "Sesiones",
    nombre: "Sesiones de embarazo",
    descripcion:
      "Guardá para siempre la dulce espera con una sesión especial de maternidad.",
    imagen:
      "https://cdn.displaypurposes.com/8ada21f7c9ee40f1139c5e50a60934e7e65ec8cd",
  },
  {
    categoria: "Sesiones",
    nombre: "Sesiones de bebés",
    descripcion:
      "Fotografías tiernas para conservar los primeros días y etapas de tu bebé.",
    imagen:
      "https://static.showit.co/1200/tjpFWc9TTQiJTgtEPrN1lw/174748/susie_boston_photography_susan_mcavoy_boston_maternity_newborn_photographer_editorial_fine-art_approach_studio_photography_motherhood_luxury_best_maternity_photographer_best_newborn_photographer_in_boston10.jpg",
  },
  {
    categoria: "Sesiones",
    nombre: "Sesiones de graduación",
    descripcion:
      "Celebrá tus logros con fotografías profesionales de tu graduación.",
    imagen:
      "https://studioadmin.photodesmoulins.com/dbimages/corpo/gallery/photo_des_moulins_photo_134_1ZM50Xm1pmHM7.jpg",
  },
  {
    categoria: "Sesiones",
    nombre: "Sesiones familiares",
    descripcion:
      "Un recuerdo de todos juntos, con fotografías naturales y especiales.",
    imagen:
      "https://www.pixreunion.com/images/hero/studio-gray-family-photo.jpg",
  },
  {
    categoria: "Sesiones",
    nombre: "Retratos personales",
    descripcion:
      "Una sesión individual para mostrar tu mejor versión.",
    imagen:
      "https://images.squarespace-cdn.com/content/v1/5324bbbce4b0aec88e8bb329/1678669432724-EKPOUZAZX37DG8YBZ3YC/Studio-Headshots-NYC_Charrell-Mack_263.jpg",
  },
];

// TEXTOS PREDETERMINADOS
const textosPredeterminados = {
  hero_titulo: "Convertimos tus recuerdos en algo inolvidable.",
  hero_descripcion:
    "Fotografías, regalos personalizados y sesiones especiales. En LASSER hacemos que tus mejores momentos duren para siempre.",
  presentacion_titulo: "Un recuerdo para cada momento",
  presentacion_descripcion:
    "Encontrá todo lo que necesitás para conservar tus recuerdos: desde una fotografía carnet hasta un regalo personalizado o una sesión fotográfica especial.",
};

// NORMALIZAR CATEGORÍAS
function normalizarTexto(texto = "") {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

// COMPONENTE PARA MOSTRAR IMÁGENES
function Imagen({ src, alt, className = "" }) {
  const [errorImagen, setErrorImagen] = useState(false);

  const imagenUrl =
    typeof src === "string" ? src.trim() : "";

  useEffect(() => {
    setErrorImagen(false);
  }, [imagenUrl]);

  if (!imagenUrl || errorImagen) {
    return (
      <div className={`imagen-fallback ${className}`}>
        Imagen no disponible
      </div>
    );
  }

  return (
    <img
      className={className}
      src={imagenUrl}
      alt={alt || "Imagen de LASSER"}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => {
        console.error("No se pudo cargar esta imagen:", imagenUrl);
        setErrorImagen(true);
      }}
    />
  );
}

// ======================================
// RUTAS
// ======================================

function App() {
  const ruta = window.location.pathname
    .toLowerCase()
    .replace(/\/+$/, "");

  if (ruta === "/admin" || ruta.startsWith("/admin/")) {
    return <Admin />;
  }

  return <PaginaPublica />;
}

// ======================================
// PÁGINA PÚBLICA
// ======================================

function PaginaPublica() {
  const [catalogo, setCatalogo] = useState(productosIniciales);
  const [sesiones, setSesiones] = useState(sesionesIniciales);
  const [textos, setTextos] = useState(textosPredeterminados);
  const [cargando, setCargando] = useState(true);

  // WHATSAPP
  const consultarWhatsApp = (
    nombreProducto = "los servicios de LASSER"
  ) => {
    const mensaje = `Hola, quiero consultar información sobre ${nombreProducto}.`;

    const enlace = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      mensaje
    )}`;

    window.open(enlace, "_blank", "noopener,noreferrer");
  };

  // CARGAR INFORMACIÓN DESDE SUPABASE
  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        const { data, error } = await supabase
          .from("productos")
          .select("*")
          .eq("activo", true)
          .order("orden", { ascending: true });

        if (!activo) return;

        if (error) {
          console.error(
            "Error cargando productos:",
            error.message
          );

          setCatalogo(productosIniciales);
          setSesiones(sesionesIniciales);
        } else if (data && data.length > 0) {
          console.log("Productos recibidos de Supabase:", data);

          setCatalogo(data);

          const sesionesBD = data.filter(
            (item) =>
              normalizarTexto(item.categoria) === "sesiones"
          );

          setSesiones(
            sesionesBD.length > 0
              ? sesionesBD
              : sesionesIniciales
          );
        } else {
          setCatalogo(productosIniciales);
          setSesiones(sesionesIniciales);
        }

        // CARGAR TEXTOS
        const {
          data: contenido,
          error: errorContenido,
        } = await supabase
          .from("contenido")
          .select("*");

        if (!activo) return;

        if (errorContenido) {
          console.error(
            "Error cargando textos:",
            errorContenido.message
          );
        } else if (contenido) {
          const nuevosTextos = {
            ...textosPredeterminados,
          };

          contenido.forEach((item) => {
            if (item.clave) {
              nuevosTextos[item.clave] =
                item.valor ?? "";
            }
          });

          setTextos(nuevosTextos);
        }
      } catch (error) {
        console.error("Error general:", error);

        if (activo) {
          setCatalogo(productosIniciales);
          setSesiones(sesionesIniciales);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarDatos();

    return () => {
      activo = false;
    };
  }, []);

  // MOSTRAR ÚNICAMENTE PRODUCTOS PERSONALIZADOS
  const productosPersonalizados = catalogo.filter(
    (item) =>
      normalizarTexto(item.categoria) === "personalizados"
  );

  return (
    <div className="pagina">
      {/* ENCABEZADO */}
      <header className="encabezado">
        <a className="logo" href="#inicio">
          <span className="logo-icono">L</span>

          <span>
            <strong>LASSER</strong>
            <small>FOTOGRAFÍA Y RECUERDOS</small>
          </span>
        </a>

        <nav className="navegacion">
          <a href="#inicio">Inicio</a>
          <a href="#paquetes">Paquetes</a>
          <a href="#fotografias-impresas">Precios</a>
          <a href="#servicios">Personalizados</a>
          <a href="#sesiones">Sesiones</a>
          <a href="#contacto">Contacto</a>
        </nav>

        <div className="encabezado-acciones">
          <button
            className="boton boton-header"
            onClick={() => consultarWhatsApp()}
          >
            Consultar
          </button>
        </div>
      </header>

      <main>
        {/* PORTADA */}
        <section className="hero" id="inicio">
          <div className="hero-contenido">
            <span className="etiqueta">
              TUS MOMENTOS, PARA SIEMPRE
            </span>

            <h1>
              {textos.hero_titulo.includes(" en ") ? (
                <>
                  {textos.hero_titulo.split(" en ")[0]}
                  <br />
                  <span>
                    en{" "}
                    {textos.hero_titulo
                      .split(" en ")
                      .slice(1)
                      .join(" en ")}
                  </span>
                </>
              ) : (
                textos.hero_titulo
              )}
            </h1>

            <p>{textos.hero_descripcion}</p>

            <div className="hero-botones">
              <a href="#servicios" className="boton">
                Ver productos
              </a>

              <a href="#sesiones" className="boton boton-claro">
                Ver sesiones
              </a>
            </div>

            <div className="hero-detalle">
              <span>✦ Fotografías</span>
              <span>✦ Personalizados</span>
              <span>✦ Sesiones</span>
            </div>
          </div>

          <div className="hero-foto">
            <Imagen
              src="https://www.pixreunion.com/images/hero/studio-gray-family-photo.jpg"
              alt="Sesión fotográfica familiar en estudio"
            />

            <div className="hero-nota">
              <span>Momentos que merecen quedarse</span>
              <strong>Para toda la vida.</strong>
            </div>
          </div>
        </section>

        {/* PRESENTACIÓN */}
        <section className="presentacion">
          <span className="etiqueta">
            BIENVENIDOS A LASSER
          </span>

          <h2>{textos.presentacion_titulo}</h2>

          <p>{textos.presentacion_descripcion}</p>
        </section>

        {/* PAQUETES Y PRECIOS */}
        <Precios />

        {/* PRODUCTOS PERSONALIZADOS */}
        <section className="seccion catalogo" id="servicios">
          <div className="titulo-seccion">
            <div>
              <span className="etiqueta">
                DETALLES ESPECIALES
              </span>

              <h2>Productos personalizados</h2>

              <p>
                Regalos únicos y detalles especiales para conservar
                tus recuerdos.
              </p>
            </div>
          </div>

          {cargando && (
            <p className="estado-catalogo">
              Cargando productos...
            </p>
          )}

          <div className="productos-grid">
            {productosPersonalizados.length > 0 ? (
              productosPersonalizados.map((item) => {
                const imagen =
                  item.imagen_url || item.imagen || "";

                return (
                  <article
                    className="producto-card"
                    key={item.id || item.nombre}
                  >
                    <div className="producto-imagen">
                      <Imagen
                        src={imagen}
                        alt={item.nombre}
                      />

                      <span className="producto-categoria">
                        Personalizados
                      </span>
                    </div>

                    <div className="producto-info">
                      <h3>{item.nombre}</h3>

                      <p>{item.descripcion}</p>

                      <div className="producto-pie">
                        <strong>
                          {item.precio || "Consultar precio"}
                        </strong>

                        <button
                          className="boton-producto"
                          onClick={() =>
                            consultarWhatsApp(item.nombre)
                          }
                          aria-label={`Consultar por ${item.nombre}`}
                        >
                          Consultar <span>↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : !cargando ? (
              <div className="sin-resultados">
                <h3>Próximamente nuevos productos</h3>

                <p>
                  Estamos preparando nuestros productos personalizados.
                  Consultanos por WhatsApp.
                </p>

                <button
                  className="boton"
                  onClick={() => consultarWhatsApp()}
                >
                  Consultar por WhatsApp
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* SESIONES FOTOGRÁFICAS */}
        <section className="sesiones-seccion" id="sesiones">
          <div className="sesiones-intro">
            <span className="etiqueta">
              MOMENTOS ESPECIALES
            </span>

            <h2>Sesiones fotográficas</h2>

            <p>
              Cada etapa de la vida merece ser recordada. Elegí tu
              sesión y consultanos para conocer más detalles.
            </p>
          </div>

          <div className="sesiones-grid">
            {sesiones.map((sesion) => (
              <article
                className="sesion-card"
                key={sesion.id || sesion.nombre}
              >
                <Imagen
                  src={sesion.imagen_url || sesion.imagen}
                  alt={sesion.nombre}
                />

                <div className="sesion-info">
                  <span>SESIÓN FOTOGRÁFICA</span>

                  <h3>{sesion.nombre}</h3>

                  <p>{sesion.descripcion}</p>

                  <button
                    onClick={() =>
                      consultarWhatsApp(sesion.nombre)
                    }
                  >
                    Consultar sesión <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* FRANJA DE CONTACTO */}
        <section className="franja">
          <div>
            <span className="etiqueta">
              UN DETALLE, UN RECUERDO
            </span>

            <h2>¿Tenés una idea especial?</h2>

            <p>
              Escribinos y consultá por fotografías, productos
              personalizados o una sesión hecha para vos.
            </p>
          </div>

          <button
            className="boton boton-blanco"
            onClick={() => consultarWhatsApp()}
          >
            Hablemos por WhatsApp <span>↗</span>
          </button>
        </section>

        {/* CONTACTO */}
        <section className="contacto" id="contacto">
          <span className="etiqueta">
            ESTAMOS PARA AYUDARTE
          </span>

          <h2>Tu próximo recuerdo comienza aquí.</h2>

          <p>
            Consultá por nuestros productos, servicios y sesiones
            fotográficas.
          </p>

          <button
            className="boton"
            onClick={() => consultarWhatsApp()}
          >
            Contactar por WhatsApp
          </button>
        </section>
      </main>

      {/* PIE DE PÁGINA */}
      <footer className="footer">
        <a className="logo logo-footer" href="#inicio">
          <span className="logo-icono">L</span>

          <span>
            <strong>LASSER</strong>
            <small>FOTOGRAFÍA Y RECUERDOS</small>
          </span>
        </a>

        <p>Conservamos tus momentos más especiales.</p>

        <span className="copyright">
          © {new Date().getFullYear()} LASSER. Todos los derechos reservados.
        </span>
      </footer>

      {/* WHATSAPP FLOTANTE */}
      <button
        className="whatsapp-flotante"
        onClick={() => consultarWhatsApp()}
        aria-label="Contactar por WhatsApp"
        title="Consultar por WhatsApp"
      >
        W
      </button>
    </div>
  );
}

export default App;
