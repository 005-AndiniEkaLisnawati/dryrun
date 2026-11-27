// Memuat jawabanmu (exercises/) atau kunci (solutions/) jika SOLUTION=1
export async function load(name) {
  const dir = process.env.SOLUTION ? '../solutions/' : '../exercises/';
  return import(new URL(dir + name + '.js', import.meta.url));
}
