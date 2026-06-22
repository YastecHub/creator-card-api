/**
 * @openapi
 * /creator-cards/{slug}:
 *   get:
 *     summary: Retrieve a Creator Card by slug
 *     description: "Public endpoint. Access rules: NF01 (not found) → NF02 (draft) → AC03 (private, no code) → AC04 (wrong code)"
 *     tags: [Creator Cards]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the creator card
 *         example: george-cooks
 *       - in: query
 *         name: access_code
 *         required: false
 *         schema:
 *           type: string
 *         description: Required for private cards
 *         example: A1B2C3
 *     responses:
 *       200:
 *         description: Card retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: "Creator Card Retrieved Successfully."
 *                 data:
 *                   $ref: '#/components/schemas/CreatorCard'
 *       404:
 *         description: Card not found or is a draft (NF01, NF02)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Access code missing or invalid (AC03, AC04)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

const { createHandler } = require('@app-core/server');
const getCard = require('@app/services/creator-card/get-card');
const { CreatorCardMessages } = require('@app/messages');

module.exports = createHandler({
  path: '/creator-cards/:slug',
  method: 'get',
  middlewares: [],
  async handler(rc, helpers) {
    const payload = {
      slug: rc.params.slug,
      access_code: rc.query.access_code,
    };

    const response = await getCard(payload);

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: CreatorCardMessages.CARD_RETRIEVED,
      data: response,
    };
  },
});
