export function splitBirthDate(text) {
  const date = text.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (iso) {
    const [, birthYear, birthMonth, birthDay] = iso;
    return { birthMonth, birthDay, birthYear };
  }

  const monthFirst = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
  if (!monthFirst) return null;
  const [, birthMonth, birthDay, birthYear] = monthFirst;
  return { birthMonth, birthDay, birthYear };
}

export function readBirthDate(form) {
  const [month, day, year] = ['birthMonth', 'birthDay', 'birthYear'].map((name) => form.get(name) ?? '');
  if (!/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day) || !/^\d{4}$/.test(year) || year === '0000') {
    return null;
  }

  const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== isoDate) return null;
  return isoDate;
}
