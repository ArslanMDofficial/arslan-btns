import { proto } from '../../../WAProto/index.js'
import {
	buildArticleCardContent,
	buildButtonsMessageContent,
	buildCarouselCardContent,
	buildCarouselMessageContent,
	buildListMessageContent
} from '../../Socket/messages-send'

describe('arslan-btns socket helpers — content builders', () => {
	describe('buildButtonsMessageContent', () => {
		it('builds a legacy buttonsMessage with ids and display text', () => {
			const content = buildButtonsMessageContent({
				text: 'Pick one option below',
				title: 'Header',
				footer: 'Arslan-MD',
				buttons: [
					{ id: 'quick_1', text: 'Quick Reply' },
					{ id: 'quick_2', text: 'Second' }
				]
			})
			expect(content.buttonsMessage.contentText).toBe('Pick one option below')
			expect(content.buttonsMessage.text).toBe('Header')
			expect(content.buttonsMessage.headerType).toBe(proto.Message.ButtonsMessage.HeaderType.TEXT)
			expect(content.buttonsMessage.buttons?.length).toBe(2)
			expect(content.buttonsMessage.buttons?.[0]?.buttonId).toBe('quick_1')
			expect(content.buttonsMessage.buttons?.[0]?.buttonText?.displayText).toBe('Quick Reply')
		})

		it('uses an empty header when no title is given', () => {
			const content = buildButtonsMessageContent({
				text: 'No header here',
				buttons: [{ id: 'a', text: 'A' }]
			})
			expect(content.buttonsMessage.headerType).toBe(proto.Message.ButtonsMessage.HeaderType.EMPTY)
			expect(content.buttonsMessage.text).toBeUndefined()
		})

		it('throws when no buttons are given', () => {
			expect(() => buildButtonsMessageContent({ text: 'x', buttons: [] })).toThrow()
		})
	})

	describe('buildListMessageContent', () => {
		it('builds a legacy listMessage with sections and rows', () => {
			const content = buildListMessageContent({
				text: 'Choose one item',
				title: 'Menu',
				buttonText: 'Tap to select',
				footer: 'Arslan-MD',
				sections: [
					{
						title: 'Main',
						rows: [
							{ id: 'it_1', title: 'First', description: 'First choice' },
							{ id: 'it_2', title: 'Second' }
						]
					}
				]
			})
			expect(content.listMessage.title).toBe('Menu')
			expect(content.listMessage.description).toBe('Choose one item')
			expect(content.listMessage.buttonText).toBe('Tap to select')
			expect(content.listMessage.listType).toBe(proto.Message.ListMessage.ListType.SINGLE_SELECT)
			expect(content.listMessage.sections?.[0]?.rows?.[0]?.rowId).toBe('it_1')
			expect(content.listMessage.sections?.[0]?.rows?.[0]?.description).toBe('First choice')
		})

		it('throws when no sections are given', () => {
			expect(() => buildListMessageContent({ text: 'x', buttonText: 'Select', sections: [] })).toThrow()
		})
	})

	describe('buildCarouselCardContent / buildCarouselMessageContent', () => {
		it('builds a card with body, footer and native_flow buttons', () => {
			const card = buildCarouselCardContent({
				title: 'Card 1',
				body: 'First card body',
				footer: 'Arslan-MD',
				buttons: [
					{
						name: 'cta_url',
						buttonParamsJson: JSON.stringify({ display_text: 'Open', url: 'https://example.com' })
					}
				]
			})
			expect(card.body?.text).toBe('First card body')
			expect(card.header?.title).toBe('Card 1')
			expect(card.nativeFlowMessage?.buttons?.[0]?.name).toBe('cta_url')
		})

		it('wraps cards into a carouselMessage', () => {
			const cards = [buildCarouselCardContent({ body: 'Card 1' }), buildCarouselCardContent({ body: 'Card 2' })]
			const content = buildCarouselMessageContent(cards)
			expect(content.carouselMessage.cards.length).toBe(2)
			expect(content.carouselMessage.messageVersion).toBe(1)
		})
	})

	describe('buildArticleCardContent', () => {
		it('builds a text message with an externalAdReply link preview', () => {
			const content = buildArticleCardContent({
				title: 'Alive',
				body: 'Bot is alive and ready.',
				sourceUrl: 'https://arslanmd.site'
			})
			expect(content.text).toBe('Bot is alive and ready.')
			const ad = content.contextInfo.externalAdReply
			expect(ad?.title).toBe('ᴀʀꜱʟᴀɴ-ᴍᴅ')
			expect(ad?.sourceUrl).toBe('https://arslanmd.site')
			expect(ad?.mediaType).toBe(1)
			expect(ad?.renderLargerThumbnail).toBe(true)
		})

		it('uses the caller bot name as the preview title when given', () => {
			const content = buildArticleCardContent({
				body: 'hello',
				botName: 'My Custom Bot'
			})
			expect(content.contextInfo.externalAdReply?.title).toBe('My Custom Bot')
		})

		it('truncates a long body into a one-line preview', () => {
			const content = buildArticleCardContent({ body: `word `.repeat(60) })
			const preview = content.contextInfo.externalAdReply?.body || ''
			expect(preview.length).toBeLessThanOrEqual(120)
			expect(preview).not.toContain('\n')
		})
	})
})
