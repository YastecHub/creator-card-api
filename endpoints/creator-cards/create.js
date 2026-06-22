/**
 * @openapi
 * /creator-cards:
 *   post:
 *     summary: Create a Creator Card
 *     description: Creates a new creator card after field validation and business rule checks.
 *     tags: [Creator Cards]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, creator_reference, status]
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 100
 *                 example: "George Cooks"
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 example: "Weekly cooking podcast"
 *               slug:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 50
 *                 description: "Auto-generated from title if omitted"
 *                 example: "george-cooks"
 *               creator_reference:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 20
 *                 example: "crt_8f2k1m9x4p7w3q5z"
 *               links:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                       example: "YouTube Channel"
 *                     url:
 *                       type: string
 *                       example: "https://youtube.com/@georgecooks"
 *               service_rates:
 *                 type: object
 *                 properties:
 *                   currency:
 *                     type: string
 *                     enum: [NGN, USD, GBP, GHS]
 *                     example: NGN
 *                   rates:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         name:
 *                           type: string
 *                           example: "IG Story Post"
 *                         description:
 *                           type: string
 *                           example: "One Instagram story mention"
 *                         amount:
 *                           type: integer
 *                           minimum: 1
 *                           example: 5000000
 *               status:
 *                 type: string
 *                 enum: [draft, published]
 *                 example: published
 *               access_type:
 *                 type: string
 *                 enum: [public, private]
 *                 default: public
 *               access_code:
 *                 type: string
 *                 minLength: 6
 *                 maxLength: 6
 *                 description: "Required if access_type is private"
 *                 example: "A1B2C3"
 *     responses:
 *       200:
 *         description: Card created successfully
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
 *                   example: "Creator Card Created Successfully."
 *                 data:
 *                   $ref: '#/components/schemas/CreatorCard'
 *       400:
 *         description: Validation error or business rule violation (SL02, AC01, AC05)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

const { createHandler } = require('@app-core/server');
const createCard = require('@app/services/creator-card/create-card');
const { CreatorCardMessages } = require('@app/messages');

module.exports = createHandler({
  path: '/creator-cards',
  method: 'post',
  middlewares: [],
  async handler(rc, helpers) {
    const payload = rc.body;

    const response = await createCard(payload);

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: CreatorCardMessages.CARD_CREATED,
      data: response,
    };
  },
});
