import { StarIcon } from '@/ui/icons/star/star'
import styles from './rating-in-stars.module.scss'

export const RatingInStars = ({ rating }: { rating: number | string }) => {
	const stars = Math.round(Number(rating))

	let ratingElem = null
	for (let i = 1; i <= 5; i++) {
		ratingElem = (
			<>
				{ratingElem}
				<StarIcon fill={stars >= i} />
			</>
		)
	}

	return <div role='img' aria-label={rating + ' / 5'} className={styles.rating}>{ratingElem}</div>
}
