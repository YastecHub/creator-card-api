const validator = require('@app-core/validator');
const { randomBytes } = require('@app-core/randomness');
const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCard = require('@app/repository/creator-card');

const spec = `root {
  title string<trim|minLength:3|maxLength:100>
  description? string<trim|maxLength:500>
  slug? string<trim|minLength:5|maxLength:50>
  creator_reference string<length:20>
  links[]? {
    title string<trim|minLength:1|maxLength:100>
    url string<trim|maxLength:200>
  }
  service_rates? {
    currency string(USD|NGN|GBP|GHS)
    rates[] {
      name string<trim|minLength:3|maxLength:100>
      description string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<length:6>
}`;

const parsedSpec = validator.parse(spec);

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function isValidSlugChar(char) {
  const code = char.charCodeAt(0);
  return (
    (code >= 97 && code <= 122) ||
    (code >= 65 && code <= 90) ||
    (code >= 48 && code <= 57) ||
    char === '-' ||
    char === '_'
  );
}

function generateSlugFromTitle(title) {
  const lower = title.toLowerCase();
  let result = '';
  for (let i = 0; i < lower.length; i++) {
    const c = lower[i];
    if (c === ' ' || c === '\t' || c === '\n') {
      result += '-';
    } else if (isValidSlugChar(c)) {
      result += c;
    }
  }
  return result;
}

function generateRandomSuffix() {
  return randomBytes(6);
}

async function createCard(serviceData, options = {}) {
  let response;
  const data = validator.validate(serviceData, parsedSpec);

  try {
    if (data.links) {
      for (let i = 0; i < data.links.length; i++) {
        const { url } = data.links[i];
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          throwAppError(CreatorCardMessages.INVALID_URL, ERROR_CODE.INVLDDATA);
        }
      }
    }

    if (data.service_rates) {
      if (!data.service_rates.rates || data.service_rates.rates.length === 0) {
        throwAppError(CreatorCardMessages.NONEMPTY_RATES, ERROR_CODE.INVLDDATA);
      }
      for (let i = 0; i < data.service_rates.rates.length; i++) {
        if (!isPositiveInteger(data.service_rates.rates[i].amount)) {
          throwAppError(CreatorCardMessages.INVALID_AMOUNT, ERROR_CODE.INVLDDATA);
        }
      }
    }

    if (data.access_type === 'private') {
      if (!data.access_code) {
        throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED, ERROR_CODE.AC01);
      }
      if (!/^[a-zA-Z0-9]{6}$/.test(data.access_code)) {
        throwAppError('access_code must be exactly 6 alphanumeric characters', ERROR_CODE.AC01);
      }
    } else {
      if (data.access_code) {
        throwAppError(CreatorCardMessages.ACCESS_CODE_NOT_ALLOWED, ERROR_CODE.AC05);
      }
      data.access_type = 'public';
      data.access_code = null;
    }

    if (data.slug) {
      for (let i = 0; i < data.slug.length; i++) {
        if (!isValidSlugChar(data.slug[i])) {
          throwAppError(CreatorCardMessages.INVALID_SLUG_CHARS, ERROR_CODE.INVLDDATA);
        }
      }
      const existingWithSlug = await CreatorCard.raw('CreatorCard').findOne({
        slug: data.slug,
        deleted: 0,
      });
      if (existingWithSlug) {
        throwAppError(CreatorCardMessages.SLUG_TAKEN, ERROR_CODE.SL02);
      }
    } else {
      let slug = generateSlugFromTitle(data.title);
      if (slug.length < 5) {
        slug = `${slug}-${generateRandomSuffix()}`;
      } else {
        const existingSlug = await CreatorCard.raw('CreatorCard').findOne({ slug, deleted: 0 });
        if (existingSlug) {
          slug = `${slug}-${generateRandomSuffix()}`;
        }
      }
      data.slug = slug;
    }

    const record = await CreatorCard.create(data);

    response = {
      id: record._id,
      title: record.title,
      description: record.description,
      slug: record.slug,
      creator_reference: record.creator_reference,
      links: record.links || [],
      service_rates: record.service_rates || null,
      status: record.status,
      access_type: record.access_type,
      access_code: record.access_code || null,
      created: record.created,
      updated: record.updated,
      deleted: record.deleted || null,
    };
  } catch (error) {
    appLogger.errorX(error, 'create-card-error');
    throw error;
  }

  return response;
}

module.exports = createCard;
