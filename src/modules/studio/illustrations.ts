import type { Breed } from '@/api/breed/breed.api'

// Each translated catalogue entry has the same suffix. Never show another breed after a rename.
const illustrations: Record<string, [string, string, Breed['type']]> = {
	'21370684': ['Шипперке', 'Schipperke', 'mediumDog'],
	'21362059': ['Лаготто романьоло', 'Lagotto Romagnolo', 'mediumDog'],
	'20788368': ['Гриффон', 'Griffon', 'mediumDog'],
	'20208614': ['Колли', 'Collie', 'bigDog'],
	'19996602': ['Цвергпинчер', 'Miniature Pinscher', 'mediumDog'],
	'18214466': ['Метис', 'Mixed breed', 'mediumDog'],
	'17927314': ['Американский булли', 'American Bully', 'bigDog'],
	'17421685': ['Малый пудель', 'Medium Poodle', 'mediumDog'],
	'17318135': ['Йоркипу', 'Yorkipoo', 'smallDog'],
	'17056029': ['Английский бульдог', 'English Bulldog', 'mediumDog'],
	'16972664': ['Корги флаффи', 'Fluffy Corgi', 'mediumDog'],
	'16972658': ['Корги кардиган', 'Cardigan Welsh Corgi', 'mediumDog'],
	'16692612': ['Петербургская орхидея', 'Petersburg Orchid', 'smallDog'],
	'16509552': ['Бивер-йорк', 'Biewer Terrier', 'smallDog'],
	'13157260': ['Ши-тцу', 'Shih Tzu', 'smallDog'],
	'12999962': ['Декоративная собака', 'Toy dog', 'smallDog'],
	'12296142': ['Вест-хайленд-уайт-терьер', 'West Highland White Terrier', 'mediumDog'],
	'11795366': ['Средняя собака', 'Medium dog', 'mediumDog'],
	'11794844': ['Кокапу', 'Cockapoo', 'mediumDog'],
	'11545574': ['Такса', 'Dachshund', 'mediumDog'],
	'11207980': ['Кавапу', 'Cavapoo', 'mediumDog'],
	'10440984': ['Энтлебухер зенненхунд', 'Entlebucher Mountain Dog', 'bigDog'],
	'10221722': ['Басенджи', 'Basenji', 'mediumDog'],
	'9365976': ['Лабрадудль', 'Labradoodle', 'bigDog'],
	'8967906': ['Бордер-колли', 'Border Collie', 'mediumDog'],
	'8903274': ['Чихуа-хуа длинношёрстная', 'Long-haired Chihuahua', 'smallDog'],
	'8879698': ['Джек-рассел-терьер', 'Jack Russell Terrier', 'mediumDog'],
	'8767722': ['Цвергшнауцер', 'Miniature Schnauzer', 'mediumDog'],
	'8385806': ['Керн-терьер', 'Cairn Terrier', 'mediumDog'],
	'8006912': ['Кавалер-кинг-чарльз-спаниель', 'Cavalier King Charles Spaniel', 'mediumDog'],
	'7733286': ['Цветная болонка', 'Russian Tsvetnaya Bolonka', 'smallDog'],
	'7645054': ['Длинношёрстная такса', 'Long-haired Dachshund', 'mediumDog'],
	'6904961': ['Английский спаниель', 'English Spaniel', 'mediumDog'],
	'6836817': ['Русская салонная собака', 'Russian Salon Dog', 'smallDog'],
	'6774507': ['Скотч-терьер', 'Scottish Terrier', 'mediumDog'],
	'6773817': ['Норвич-терьер', 'Norwich Terrier', 'mediumDog'],
	'6524543': ['Папильон', 'Papillon', 'smallDog'],
	'6103597': ['Карликовый пудель', 'Miniature Poodle', 'mediumDog'],
	'6000217': ['Мальтезе', 'Maltese', 'smallDog'],
	'5735651': ['Керри-блю-терьер', 'Kerry Blue Terrier', 'bigDog'],
	'5662465': ['Английский кокер-спаниель', 'English Cocker Spaniel', 'mediumDog'],
	'5562311': ['Мопс', 'Pug', 'mediumDog'],
	'5516357': ['Русский спаниель', 'Russian Spaniel', 'mediumDog'],
	'5490475': ['Кошка', 'Cat', 'cat'],
	'5408617': ['Крупная собака', 'Large dog', 'bigDog'],
	'5153197': ['Сиба-ину', 'Shiba Inu', 'mediumDog'],
	'5102655': ['Пекинес', 'Pekingese', 'smallDog'],
	'5097441': ['Шелти', 'Shetland Sheepdog', 'mediumDog'],
	'4938015': ['Пти-брабансон', 'Petit Brabançon', 'mediumDog'],
	'4878359': ['Французский бульдог', 'French Bulldog', 'mediumDog'],
	'4831983': ['Аффенпинчер', 'Affenpinscher', 'mediumDog'],
	'4820435': ['Китайская хохлатая (пуховка)', 'Chinese Crested Powderpuff', 'smallDog'],
	'beagle': ['Бигль', 'Beagle', 'mediumDog'],
	'4787731': ['Чихуа-хуа гладкошёрстная', 'Smooth-haired Chihuahua', 'smallDog'],
	'4768995': ['Короткошёрстная такса', 'Smooth-haired Dachshund', 'mediumDog'],
	'4712509': ['Корги пемброк', 'Pembroke Welsh Corgi', 'mediumDog'],
}

export function illustrationFor(b: Breed) {
	const prefix = (b.id === 'demo-' + b.language + '-beagle' ? 'demo-' : 'mg-') + b.language + '-'
	if (!b.id.startsWith(prefix)) return
	const key = b.id.slice(prefix.length)
	if (!Object.hasOwn(illustrations, key)) return
	const [ru, en, type] = illustrations[key]
	if (b.type === type && b.name === (b.language === 'ru' ? ru : en)) return 'breeds/' + key
}
