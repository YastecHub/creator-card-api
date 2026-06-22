const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCard = require('@app/repository/creator-card');

async function deleteCard(serviceData, options = {}) {
  let response;
  const { slug, creator_reference } = serviceData;

  try {
    if (!creator_reference || creator_reference.length !== 20) {
      throwAppError(CreatorCardMessages.CREATOR_REF_REQUIRED, ERROR_CODE.INVLDDATA);
    }

    const record = await CreatorCard.findOne({ query: { slug } });

    if (!record) {
      throwAppError(CreatorCardMessages.CARD_NOT_FOUND, ERROR_CODE.NF01);
    }

    await CreatorCard.deleteOne({ query: { slug } });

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
      deleted: Date.now(),
    };
  } catch (error) {
    appLogger.errorX(error, 'delete-card-error');
    throw error;
  }

  return response;
}

module.exports = deleteCard;
