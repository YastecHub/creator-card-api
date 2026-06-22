const { throwAppError, ERROR_CODE } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const { CreatorCardMessages } = require('@app/messages');
const CreatorCard = require('@app/repository/creator-card');

async function getCard(serviceData, options = {}) {
  let response;
  const { slug, access_code } = serviceData;

  try {
    const record = await CreatorCard.findOne({ query: { slug } });

    if (!record) {
      throwAppError(CreatorCardMessages.CARD_NOT_FOUND, ERROR_CODE.NF01);
    }

    if (record.status === 'draft') {
      throwAppError(CreatorCardMessages.CARD_IS_DRAFT, ERROR_CODE.NF02);
    }

    if (record.access_type === 'private') {
      if (!access_code) {
        throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED_FOR_PRIVATE, ERROR_CODE.AC03);
      }
      if (record.access_code !== access_code) {
        throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, ERROR_CODE.AC04);
      }
    }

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
      created: record.created,
      updated: record.updated,
      deleted: record.deleted || null,
    };
  } catch (error) {
    appLogger.errorX(error, 'get-card-error');
    throw error;
  }

  return response;
}

module.exports = getCard;
