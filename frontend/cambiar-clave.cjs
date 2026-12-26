const { createClient } = require("@supabase/supabase-js");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function main() {
  try {
    const { data, error } = await supabase.auth.admin.listUsers();
    if (error) throw error;

    const user = data.users.find(
      u => u.email?.toLowerCase() === "camilitahering@gmail.com"
    );

    if (!user) throw new Error("No se encontró el administrador.");

    rl.question("Escribí tu nueva contraseña: ", async password => {
      try {
        if (password.length < 8) throw new Error("Mínimo 8 caracteres.");

        const { error } = await supabase.auth.admin.updateUserById(
          user.id,
          { password }
        );

        if (error) throw error;
        console.log("¡Contraseña actualizada correctamente!");
      } catch (e) {
        console.error("Error:", e.message);
      } finally {
        rl.close();
      }
    });
  } catch (e) {
    console.error("Error:", e.message);
    rl.close();
  }
}

main();
