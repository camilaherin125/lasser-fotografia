
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import "./Admin.css";

const textosIniciales = [
  {
    clave: "hero_titulo",
    valor: "Convertimos tus recuerdos en algo inolvidable.",
  },
  {
    clave: "hero_descripcion",
    valor:
      "Fotografías, regalos personalizados y sesiones especiales. En LASSER hacemos que tus mejores momentos duren para siempre.",
  },
  {
    clave: "presentacion_titulo",
    valor: "Un recuerdo para cada momento",
  },
  {
    clave: "presentacion_descripcion",
    valor:
      "Encontrá todo lo que necesitás para conservar tus recuerdos: desde una fotografía carnet hasta un regalo personalizado o una sesión fotográfica especial.",
  },
];

const formularioInicial = {
  nombre: "",
  descripcion: "",
  categoria: "Fotografías",
  precio: "",
  imagen: null,
};

export default function Admin() {
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [pestana, setPestana] = useState("productos");
  const [productos, setProductos] = useState([]);
  const [textos, setTextos] = useState(textosIniciales);
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [producto, setProducto] = useState(formularioInicial);
  const [editando, setEditando] = useState(null);

  // COMPROBAR SESIÓN
  useEffect(() => {
    let activo = true;

    const comprobarSesion = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!activo) return;

      if (error) {
        setMensaje("Error al comprobar la sesión: " + error.message);
      }

      setSesion(data?.session || null);
      setCargando(false);

      if (data?.session) {
        cargarDatos();
      }
    };

    comprobarSesion();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!activo) return;

      setSesion(session);

      if (session) {
        cargarDatos();
      } else {
        setProductos([]);
      }
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  // INICIAR SESIÓN
  async function iniciarSesion(e) {
    e.preventDefault();
    setMensaje("");
    setGuardando(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password,
    });

    if (error) {
      setMensaje("No se pudo iniciar sesión: " + error.message);
    } else {
      setSesion(data.session);
      setMensaje("Sesión iniciada correctamente.");
      await cargarDatos();
    }

    setGuardando(false);
  }

  // CERRAR SESIÓN
  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMensaje("No se pudo cerrar sesión: " + error.message);
      return;
    }

    setSesion(null);
    setProductos([]);
    setMensaje("");
    setPassword("");
    setCorreo("");
    limpiarFormulario();
  }

  // CARGAR PRODUCTOS Y TEXTOS
  async function cargarDatos() {
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .order("orden", { ascending: true });

    if (error) {
      setMensaje("Error al cargar productos: " + error.message);
    } else {
      setProductos(data || []);
    }

    const { data: contenido, error: errorContenido } = await supabase
      .from("contenido")
      .select("*");

    if (errorContenido) {
      setMensaje("Error al cargar textos: " + errorContenido.message);
    } else if (contenido) {
      const textosActualizados = textosIniciales.map((item) => {
        const encontrado = contenido.find(
          (registro) => registro.clave === item.clave
        );

        return encontrado
          ? { ...item, valor: encontrado.valor }
          : item;
      });

      setTextos(textosActualizados);
    }
  }

  // CAMBIAR DATOS DEL FORMULARIO
  function cambiarProducto(e) {
    const { name, value, files } = e.target;

    setProducto((actual) => ({
      ...actual,
      [name]: files ? files[0] : value,
    }));
  }

  // LIMPIAR FORMULARIO
  function limpiarFormulario() {
    setProducto(formularioInicial);
    setEditando(null);
  }

  // CAMBIAR PESTAÑA
  function cambiarPestana(nuevaPestana) {
    limpiarFormulario();
    setMensaje("");
    setPestana(nuevaPestana);

    if (nuevaPestana === "sesiones") {
      setProducto({
        ...formularioInicial,
        categoria: "Sesiones",
      });
    }
  }

  // GUARDAR PRODUCTO O SESIÓN
  async function guardarProducto(e) {
    e.preventDefault();

    setGuardando(true);
    setMensaje("");

    try {
      let imagen_url = editando?.imagen_url || null;

      // SUBIR FOTOGRAFÍA A SUPABASE STORAGE
      if (producto.imagen) {
        const extension = producto.imagen.name.split(".").pop();
        const nombreArchivo = `${Date.now()}.${extension}`;

        const { error: errorImagen } = await supabase.storage
          .from("catalogo")
          .upload(nombreArchivo, producto.imagen, {
            upsert: true,
          });

        if (errorImagen) {
          throw errorImagen;
        }

        const { data } = supabase.storage
          .from("catalogo")
          .getPublicUrl(nombreArchivo);

        imagen_url = data.publicUrl;
      }

      // DETERMINAR CATEGORÍA
      const categoria =
        pestana === "sesiones"
          ? "Sesiones"
          : producto.categoria;

      const datos = {
        nombre: producto.nombre.trim(),
        descripcion: producto.descripcion,
        categoria,
        precio: producto.precio || "Consultar precio",
        imagen_url,
        activo: true,
      };

      let resultado;

      if (editando) {
        resultado = await supabase
          .from("productos")
          .update(datos)
          .eq("id", editando.id);
      } else {
        resultado = await supabase
          .from("productos")
          .insert([datos]);
      }

      if (resultado.error) {
        throw resultado.error;
      }

      setMensaje(
        editando
          ? pestana === "sesiones"
            ? "Sesión actualizada correctamente."
            : "Producto actualizado correctamente."
          : pestana === "sesiones"
            ? "Sesión agregada correctamente."
            : "Producto agregado correctamente."
      );

      limpiarFormulario();
      await cargarDatos();
    } catch (error) {
      setMensaje("Error al guardar: " + error.message);
    } finally {
      setGuardando(false);
    }
  }

  // EDITAR PRODUCTO O SESIÓN
  function seleccionarEdicion(item) {
    const esSesion =
      String(item.categoria || "").trim().toLowerCase() === "sesiones";

    setPestana(esSesion ? "sesiones" : "productos");
    setEditando(item);

    setProducto({
      nombre: item.nombre || "",
      descripcion: item.descripcion || "",
      categoria: item.categoria || "Fotografías",
      precio: item.precio || "",
      imagen: null,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ELIMINAR PRODUCTO O SESIÓN
  async function eliminarProducto(id) {
    const confirmar = window.confirm(
      "¿Seguro que querés eliminar este registro? Esta acción no se puede deshacer."
    );

    if (!confirmar) return;

    setMensaje("");

    const { error } = await supabase
      .from("productos")
      .delete()
      .eq("id", id);

    if (error) {
      setMensaje("No se pudo eliminar: " + error.message);
    } else {
      setMensaje("Registro eliminado correctamente.");

      if (editando?.id === id) {
        limpiarFormulario();
      }

      await cargarDatos();
    }
  }

  // CAMBIAR TEXTOS
  function cambiarTexto(clave, valor) {
    setTextos((actuales) =>
      actuales.map((item) =>
        item.clave === clave
          ? { ...item, valor }
          : item
      )
    );
  }

  // GUARDAR TEXTOS
  async function guardarTextos() {
    setGuardando(true);
    setMensaje("");

    const { error } = await supabase
      .from("contenido")
      .upsert(textos, {
        onConflict: "clave",
      });

    if (error) {
      setMensaje("Error al guardar los textos: " + error.message);
    } else {
      setMensaje("Textos guardados correctamente.");
    }

    setGuardando(false);
  }

  // FILTRAR PRODUCTOS
  const productosRegistrados = productos.filter(
    (item) =>
      String(item.categoria || "").trim().toLowerCase() !== "sesiones"
  );

  // FILTRAR SESIONES
  const sesionesRegistradas = productos.filter(
    (item) =>
      String(item.categoria || "").trim().toLowerCase() === "sesiones"
  );

  const registrosActuales =
    pestana === "sesiones"
      ? sesionesRegistradas
      : productosRegistrados;

  // PANTALLA DE CARGA
  if (cargando) {
    return (
      <div className="admin-cargando">
        Cargando panel de LASSER...
      </div>
    );
  }

  // INICIO DE SESIÓN
  if (!sesion) {
    return (
      <main className="admin-login">
        <form
          className="admin-login-card"
          onSubmit={iniciarSesion}
        >
          <h1>LASSER</h1>

          <p>Panel de administración</p>

          <label htmlFor="correo-admin">
            Correo electrónico
          </label>

          <input
            id="correo-admin"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="Ingresá tu correo"
            autoComplete="username"
            required
          />

          <label htmlFor="password-admin">
            Contraseña
          </label>

          <input
            id="password-admin"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingresá tu contraseña"
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={guardando}>
            {guardando ? "Ingresando..." : "Iniciar sesión"}
          </button>

          {mensaje && (
            <p className="admin-mensaje">
              {mensaje}
            </p>
          )}

          <a href="/">
            Volver a la página principal
          </a>
        </form>
      </main>
    );
  }

  // PANEL DE ADMINISTRACIÓN
  return (
    <main className="admin-panel">
      <header className="admin-header">
        <div>
          <h1>LASSER</h1>
          <p>Administración de tu página web</p>
        </div>

        <button
          onClick={cerrarSesion}
          className="admin-salir"
        >
          Cerrar sesión
        </button>
      </header>

      {/* PESTAÑAS */}
      <nav className="admin-tabs">
        <button
          className={pestana === "productos" ? "activo" : ""}
          onClick={() => cambiarPestana("productos")}
        >
          Productos
        </button>

        <button
          className={pestana === "sesiones" ? "activo" : ""}
          onClick={() => cambiarPestana("sesiones")}
        >
          Sesiones fotográficas
        </button>

        <button
          className={pestana === "textos" ? "activo" : ""}
          onClick={() => cambiarPestana("textos")}
        >
          Textos de la página
        </button>

        <a href="/">
          Ver página web ↗
        </a>
      </nav>

      {mensaje && (
        <div className="admin-aviso">
          {mensaje}
        </div>
      )}

      {/* ADMINISTRAR PRODUCTOS Y SESIONES */}
      {(pestana === "productos" || pestana === "sesiones") && (
        <section className="admin-contenido">
          <h2>
            {editando
              ? pestana === "sesiones"
                ? "Editar sesión fotográfica"
                : "Editar producto"
              : pestana === "sesiones"
                ? "Agregar sesión fotográfica"
                : "Agregar producto"}
          </h2>

          <p>
            {pestana === "sesiones"
              ? "Agregá las fotografías y los detalles de tus sesiones fotográficas."
              : "Administrá los productos que aparecen en tu página web."}
          </p>

          <form
            className="admin-formulario"
            onSubmit={guardarProducto}
          >
            <label>
              {pestana === "sesiones"
                ? "Nombre de la sesión"
                : "Nombre del producto"}
            </label>

            <input
              name="nombre"
              value={producto.nombre}
              onChange={cambiarProducto}
              required
              placeholder={
                pestana === "sesiones"
                  ? "Ej. Sesiones de embarazo"
                  : "Ej. Tazas personalizadas"
              }
            />

            <label>Descripción</label>

            <textarea
              name="descripcion"
              value={producto.descripcion}
              onChange={cambiarProducto}
              placeholder="Escribí una descripción"
            />

            {pestana === "productos" && (
              <>
                <label>Categoría</label>

                <select
                  name="categoria"
                  value={producto.categoria}
                  onChange={cambiarProducto}
                >
                  <option>Fotografías</option>
                  <option>Personalizados</option>
                  <option>Fotografía analógica</option>
                </select>
              </>
            )}

            <label>
              {pestana === "sesiones"
                ? "Precio de la sesión"
                : "Precio del producto"}
            </label>

            <input
              name="precio"
              value={producto.precio}
              onChange={cambiarProducto}
              placeholder="Ej. 150 Bs o Consultar precio"
            />

            <label>
              {pestana === "sesiones"
                ? "Fotografía de la sesión"
                : "Fotografía del producto"}
            </label>

            <input
              type="file"
              name="imagen"
              accept="image/*"
              onChange={cambiarProducto}
            />

            {editando?.imagen_url && !producto.imagen && (
              <div>
                <p>Fotografía actual:</p>

                <img
                  className="admin-vista-imagen"
                  src={editando.imagen_url}
                  alt="Imagen actual"
                />
              </div>
            )}

            {producto.imagen && (
              <p>
                Nueva fotografía seleccionada: {producto.imagen.name}
              </p>
            )}

            <div className="admin-acciones">
              <button
                type="submit"
                disabled={guardando}
              >
                {guardando
                  ? "Guardando..."
                  : editando
                    ? "Guardar cambios"
                    : pestana === "sesiones"
                      ? "Agregar sesión"
                      : "Agregar producto"}
              </button>

              {editando && (
                <button
                  type="button"
                  className="admin-cancelar"
                  onClick={limpiarFormulario}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* LISTA DE REGISTROS */}
          <h2 className="admin-titulo-lista">
            {pestana === "sesiones"
              ? `Sesiones registradas (${sesionesRegistradas.length})`
              : `Productos registrados (${productosRegistrados.length})`}
          </h2>

          <div className="admin-lista">
            {registrosActuales.length > 0 ? (
              registrosActuales.map((item) => (
                <article
                  className="admin-producto"
                  key={item.id}
                >
                  {item.imagen_url ? (
                    <img
                      src={item.imagen_url}
                      alt={item.nombre}
                    />
                  ) : (
                    <div className="admin-sin-imagen">
                      Sin imagen
                    </div>
                  )}

                  <div className="admin-producto-info">
                    <h3>{item.nombre}</h3>
                    <p>{item.categoria}</p>
                    <p>{item.precio || "Sin precio"}</p>
                  </div>

                  <div className="admin-producto-acciones">
                    <button
                      onClick={() => seleccionarEdicion(item)}
                    >
                      Editar
                    </button>

                    <button
                      className="eliminar"
                      onClick={() => eliminarProducto(item.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="sin-resultados">
                <h3>
                  {pestana === "sesiones"
                    ? "Todavía no hay sesiones registradas"
                    : "Todavía no hay productos registrados"}
                </h3>

                <p>
                  Completá el formulario de arriba para agregar el primero.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ADMINISTRAR TEXTOS */}
      {pestana === "textos" && (
        <section className="admin-contenido">
          <h2>Editar textos de la página principal</h2>

          <p>
            Modificá los textos y guardá los cambios.
          </p>

          {textos.map((item) => (
            <div
              className="admin-texto-campo"
              key={item.clave}
            >
              <label>
                {item.clave === "hero_titulo" &&
                  "Título principal"}

                {item.clave === "hero_descripcion" &&
                  "Descripción principal"}

                {item.clave === "presentacion_titulo" &&
                  "Título de presentación"}

                {item.clave === "presentacion_descripcion" &&
                  "Descripción de presentación"}
              </label>

              <textarea
                value={item.valor}
                onChange={(e) =>
                  cambiarTexto(item.clave, e.target.value)
                }
                rows={3}
              />
            </div>
          ))}

          <button
            onClick={guardarTextos}
            disabled={guardando}
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </section>
      )}
    </main>
  );
}
