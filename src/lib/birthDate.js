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

function invalidBirthDate(field, message) {
  return { date: null, issue: { field, message } };
}

export function readBirthDate(form) {
  const [month, day, year] = ['birthMonth', 'birthDay', 'birthYear'].map((name) => form.get(name) ?? '');
  if (!/^\d{1,2}$/.test(month) || Number(month) < 1 || Number(month) > 12) {
    return invalidBirthDate('birthMonth', 'Enter a month from 1 to 12.');
  }
  if (!/^\d{1,2}$/.test(day) || Number(day) < 1 || Number(day) > 31) {
    return invalidBirthDate('birthDay', 'Enter a day from 1 to 31.');
  }
  if (!/^\d{4}$/.test(year) || year === '0000') {
    return invalidBirthDate('birthYear', 'Enter a valid four-digit year.');
  }

  const monthStart = `${year}-${month.padStart(2, '0')}`;
  const lastDay = new Date(`${monthStart}-01T00:00:00Z`);
  lastDay.setUTCMonth(Number(month), 0);
  if (Number(day) > lastDay.getUTCDate()) {
    const monthName = lastDay.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
    return invalidBirthDate('birthDay', `${monthName} ${year} has ${lastDay.getUTCDate()} days.`);
  }

  const date = `${monthStart}-${day.padStart(2, '0')}`;
  const birthday = new Date(`${date}T00:00:00`);
  const today = new Date();
  if (birthday > today) return invalidBirthDate('birthYear', 'Date of birth can’t be in the future.');

  const yearDifference = today.getFullYear() - birthday.getFullYear();
  const birthdayPassed = today.getMonth() > birthday.getMonth() ||
    (today.getMonth() === birthday.getMonth() && today.getDate() >= birthday.getDate());
  if (yearDifference < 18 || (yearDifference === 18 && !birthdayPassed)) {
    return invalidBirthDate('birthYear', 'You must be 18 or older.');
  }
  return { date, issue: null };
}
