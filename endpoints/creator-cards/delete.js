/**
 * @openapi
 * /creator-cards/{slug}:
 *   delete:
 *     summary: Delete a Creator Card by slug
 *     description: Soft-deletes the card. Deleted cards return 404 (NF01) on GET.
 *     tags: [Creator Cards]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: The slug of the creator card to delete
 *         example: george-cooks
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [creator_reference]
 *             properties:
 *               creator_reference:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 20
 *                 example: "crt_8f2k1m9x4p7w3q5z"
 *     responses:
 *       200:
 *         description: Card deleted successfully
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
 *                   example: "Creator Card Deleted Successfully."
 *                 data:
 *                   $ref: '#/components/schemas/CreatorCard'
 *       404:
 *         description: Card not found (NF01)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

const { createHandler } = require('@app-core/server');
const deleteCard = require('@app/services/creator-card/delete-card');
const { CreatorCardMessages } = require('@app/messages');

module.exports = createHandler({
  path: '/creator-cards/:slug',
  method: 'delete',
  middlewares: [],
  async handler(rc, helpers) {
    const payload = {
      slug: rc.params.slug,
      creator_reference: rc.body.creator_reference,
    };

    const response = await deleteCard(payload);

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: CreatorCardMessages.CARD_DELETED,
      data: response,
    };
  },
});
