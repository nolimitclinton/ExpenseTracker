export const isSameMonth = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export const startOfWeek = (d = new Date()) => {
  const x = new Date(d);
  const day = x.getDay(); 
  const diff = (day === 0 ? -6 : 1) - day; 
  x.setDate(x.getDate() + diff);
  x.setHours(0,0,0,0);
  return x;
};