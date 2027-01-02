import type { Language } from '@/i18n/types'
import type { CamelToKebab } from '@/utils/types'

export const CONSTANT_TYPES = {
	studio: 'studio',
	homePage: 'home-page',
	vacanciesPage: 'vacancies-page',
	mastersPage: 'masters-page',
	dogsPage: 'dogs-page',
	catsPage: 'cats-page',
	reviews: 'reviews',
}

export type ConstantType = keyof typeof CONSTANT_TYPES

export const STUDIO_NAMES = {
	title: 'title',
	book: 'book',
	seePrices: 'see-prices',
	navPrices: 'nav-prices',
	navGallery: 'nav-gallery',
	navAbout: 'nav-about',
	navContacts: 'nav-contacts',
	callCat: 'call-cat',
	callDog: 'call-dog',
	dogHello: 'dog-hello',
	dogOne: 'dog-one',
	dogTwo: 'dog-two',
	dogThree: 'dog-three',
	catHello: 'cat-hello',
	catOne: 'cat-one',
	catTwo: 'cat-two',
	catThree: 'cat-three',
	pricesTitle: 'prices-title',
	pricesIntro: 'prices-intro',
	who: 'who',
	dog: 'dog',
	cat: 'cat',
	breed: 'breed',
	search: 'search',
	general: 'general',
	noMatch: 'no-match',
	chooseSuggestion: 'choose-suggestion',
	tryAgain: 'try-again',
	missing: 'missing',
	linkGallery: 'link-gallery',
	weight: 'weight',
	allWeights: 'all-weights',
	options: 'options',
	noPrices: 'no-prices',
	ratesNote: 'rates-note',
	galleryTitle: 'gallery-title',
	dogs: 'dogs',
	cats: 'cats',
	chooseBreed: 'choose-breed',
	pickPhotos: 'pick-photos',
	before: 'before',
	after: 'after',
	slide: 'slide',
	exampleText: 'example-text',
	noPhotos: 'no-photos',
	backPrices: 'back-prices',
	sameBreed: 'same-breed',
	bookingBrand: 'booking-brand',
	bookingTitle: 'booking-title',
	bookingNote: 'booking-note',
	askTitle: 'ask-title',
	askNote: 'ask-note',
	selection: 'selection',
	copySelection: 'copy-selection',
	bookingLink: 'booking-link',
	telegram: 'telegram',
	whatsapp: 'whatsapp',
	max: 'max',
	bookingWarning: 'booking-warning',
	faqStart: 'faq-start',
	faqEnd: 'faq-end',
	tagline: 'tagline',
	welcome: 'welcome',
	contactTitle: 'contact-title',
	staff: 'staff',
	top: 'top',
	accent: 'accent',
	intro: 'intro',
	visitTitle: 'visit-title',
	visit: 'visit',
	address: 'address',
	hours: 'hours',
	questionOne: 'question-one',
	answerOne: 'answer-one',
	questionTwo: 'question-two',
	answerTwo: 'answer-two',
	questionThree: 'question-three',
	answerThree: 'answer-three',
	questionFour: 'question-four',
	answerFour: 'answer-four',
} as const

export const CONSTANT_NAMES = {
	...STUDIO_NAMES,
	mainTitle: 'main-title',
	mainDescription: 'main-description',
	aboutUsTitle: 'about-us-title',
	aboutUsDescription: 'about-us-description',
	proceduresForDogsTitle: 'procedures-for-dogs-title',
	proceduresForDogsDescription: 'procedures-for-dogs-description',
	proceduresForCatsTitle: 'procedures-for-cats-title',
	proceduresForCatsDescription: 'procedures-for-cats-description',
	valuesTitle: 'values-title',
	rating: 'rating',
	amount: 'amount',
	personalRating: 'personal-rating',
	personalAmount: 'personal-amount',
	cleanRating: 'clean-rating',
	cleanAmount: 'clean-amount',
} as const

export type ConstantName = keyof typeof CONSTANT_NAMES

export type FullConstantName = Partial<Record<`${ConstantType}_${ConstantName}`, string>>

export type Constant = {
	createdAt: Date
	name: CamelToKebab<ConstantName>
	language: Language
	updatedAt: Date
	type: CamelToKebab<ConstantType>
	value: string
}

export type ConstantDto = {
	updatedAt?: string
	valueEn: string
	create?: boolean
	type: CamelToKebab<ConstantType>
	name: CamelToKebab<ConstantName>
	value: string
}
