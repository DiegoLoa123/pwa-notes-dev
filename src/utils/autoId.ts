
export function generateId(items:any[]): number {
  if (!items || items.length === 0) return 1;

  let maxId = Math.max(...items.map(item => item.id));
  let newId = maxId + 1;

  // Seguridad extra por si acaso
  while (items.some(item => item.id === newId)) {
    newId++;
  }
  return newId;
}