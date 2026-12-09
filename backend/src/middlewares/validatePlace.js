const GENDER_PREFERENCES = ['any', 'male', 'female'];

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isInt = (v, min) => Number.isInteger(Number(v)) && v !== '' && v !== null && Number(v) >= min;

// Valida e normaliza o corpo da requisição. Em caso de erro responde 400
// com a lista de campos inválidos; caso contrário, substitui req.body pelos
// valores já convertidos (evita `undefined` nos binds do mysql2).
function buildValidator({ requireUser }) {
  return (req, res, next) => {
    const b = req.body || {};
    const errors = [];

    if (requireUser && !isNonEmptyString(b.id_user)) errors.push('id_user');
    ['address', 'city', 'state'].forEach((f) => {
      if (!isNonEmptyString(b[f])) errors.push(f);
    });
    if (!isInt(b.guests, 1)) errors.push('guests');
    if (!isInt(b.rooms, 0)) errors.push('rooms');
    if (!isInt(b.bathrooms, 0)) errors.push('bathrooms');
    if (!(Number(b.value) > 0) || Number(b.value) >= 100000000) errors.push('value');

    const gender = b.gender_preference ?? 'any';
    if (!GENDER_PREFERENCES.includes(gender)) errors.push('gender_preference');

    if (b.description != null && typeof b.description !== 'string') errors.push('description');
    if (b.image_url != null && typeof b.image_url !== 'string') errors.push('image_url');

    if (errors.length > 0) {
      return res.status(400).json({ error: 'Dados inválidos', fields: errors });
    }

    req.body = {
      ...(requireUser && { id_user: b.id_user.trim() }),
      address: b.address.trim(),
      city: b.city.trim(),
      state: b.state.trim(),
      guests: Number(b.guests),
      rooms: Number(b.rooms),
      bathrooms: Number(b.bathrooms),
      garage: Boolean(b.garage),
      value: Number(b.value),
      description: b.description ?? null,
      gender_preference: gender,
      image_url: b.image_url || null,
    };
    next();
  };
}

function validateId(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }
  next();
}

module.exports = {
  validateCreatePlace: buildValidator({ requireUser: true }),
  validateUpdatePlace: buildValidator({ requireUser: false }),
  validateId,
};
