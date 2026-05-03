import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'https://api.freeapi.app/api/v1/public/youtube/videos'
function formatNumber(value) {
	const number = Number(value)

	if (Number.isNaN(number)) {
		return '0'
	}

	return new Intl.NumberFormat('en', {
		notation: 'compact',
		maximumFractionDigits: 1,
	}).format(number)
}

function formatPublishedDate(dateValue) {
	const publishedDate = new Date(dateValue)

	if (Number.isNaN(publishedDate.getTime())) {
		return 'Recently'
	}

	const diffInSeconds = Math.floor((Date.now() - publishedDate.getTime()) / 1000)

	if (diffInSeconds < 60) return 'Just now'

	const intervals = [
		{ label: 'year', seconds: 60 * 60 * 24 * 365 },
		{ label: 'month', seconds: 60 * 60 * 24 * 30 },
		{ label: 'week', seconds: 60 * 60 * 24 * 7 },
		{ label: 'day', seconds: 60 * 60 * 24 },
		{ label: 'hour', seconds: 60 * 60 },
		{ label: 'minute', seconds: 60 },
	]

	for (const interval of intervals) {
		const value = Math.floor(diffInSeconds / interval.seconds)

		if (value >= 1) {
			return `${value} ${interval.label}${value > 1 ? 's' : ''} ago`
		}
	}

	return 'Just now'
}

function formatDuration(duration = '') {
	const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)

	if (!match) {
		return '0:00'
	}

	const hours = Number(match[1] || 0)
	const minutes = Number(match[2] || 0)
	const seconds = Number(match[3] || 0)

	if (hours > 0) {
		return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
	}

	return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function clampText(text, maxLength) {
	if (!text) {
		return ''
	}

	if (text.length <= maxLength) {
		return text
	}

	return `${text.slice(0, maxLength).trimEnd()}...`
}

function extractVideos(payload) {
	const rawItems = payload?.data?.data ?? []

	return rawItems.map((entry) => {
		const video = entry?.items ?? {}
		const snippet = video.snippet ?? {}
		const statistics = video.statistics ?? {}
		const contentDetails = video.contentDetails ?? {}
		const thumbnails = snippet.thumbnails ?? {}
		const thumbnailUrl = thumbnails.maxres?.url || thumbnails.high?.url || thumbnails.medium?.url || thumbnails.default?.url || ''

		return {
			id: video.id,
			title: snippet.title || snippet.localized?.title || 'Untitled video',
			channelTitle: snippet.channelTitle || 'Unknown channel',
			description: snippet.description || snippet.localized?.description || 'No description available.',
			thumbnailUrl,
			duration: formatDuration(contentDetails.duration),
			views: formatNumber(statistics.viewCount),
			publishedAt: formatPublishedDate(snippet.publishedAt),
		}
	})
}

function App() {
	const [videos, setVideos] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		const controller = new AbortController()

		async function loadVideos() {
			try {
				setLoading(true)
				setError('')

				const response = await fetch(API_URL, { signal: controller.signal })

				if (!response.ok) {
					throw new Error(`Request failed with status ${response.status}`)
				}

				const payload = await response.json()
				const nextVideos = extractVideos(payload)

				setVideos(nextVideos)
			} catch (fetchError) {
				if (fetchError.name !== 'AbortError') {
					setError('Could not load videos right now. Please refresh and try again.')
				}
			} finally {
				setLoading(false)
			}
		}

		loadVideos()

		return () => controller.abort()
	}, [])

	const featuredVideo = videos[0]
	const gridVideos = useMemo(() => videos.slice(1), [videos])

	return (
		<main className="app-shell">
			<section className="app-hero">
				<div className="hero-copy">
					<p className="eyebrow">FreeAPI / Web Dev Cohort 2026</p>
					<h1>YouTube-style video browsing UI</h1>
					<p className="hero-description">
						A polished listing experience powered by the FreeAPI YouTube feed, with responsive cards, metadata, and a
						featured-first layout.
					</p>

					<div className="hero-stats">
						<div>
							<span>{videos.length}</span>
							<p>Videos loaded</p>
						</div>
						<div>
							<span>{featuredVideo ? featuredVideo.views : '0'}</span>
							<p>Featured views</p>
						</div>
						<div>
							<span>{featuredVideo ? featuredVideo.duration : '0:00'}</span>
							<p>Featured duration</p>
						</div>
					</div>
				</div>

				<aside className="hero-panel">
					<p>Feed snapshot</p>
					<strong>{featuredVideo ? featuredVideo.title : 'Waiting for video data'}</strong>
					<span>{featuredVideo ? featuredVideo.channelTitle : 'Fetching the latest uploads...'}</span>
				</aside>
			</section>

			<section className="content-card">
				<div className="content-header">
					<div>
						<p className="section-label">Trending videos</p>
						<h2>Browse the latest uploads</h2>
					</div>
					<p className="section-note">Fetched from the public FreeAPI endpoint.</p>
				</div>

				{loading ? (
					<div className="state-panel">Loading videos...</div>
				) : error ? (
					<div className="state-panel state-panel-error">{error}</div>
				) : videos.length === 0 ? (
					<div className="state-panel">No videos were returned by the API.</div>
				) : (
					<>
						{featuredVideo ? (
							<article className="featured-card">
								<div className="featured-media">
									<img src={featuredVideo.thumbnailUrl} alt={featuredVideo.title} />
									<span className="duration-badge">{featuredVideo.duration}</span>
								</div>

								<div className="featured-content">
									<p className="card-tag">Featured</p>
									<h3>{featuredVideo.title}</h3>
									<p className="card-meta">
										{featuredVideo.channelTitle} · {featuredVideo.views} views · {featuredVideo.publishedAt}
									</p>
									<details className="description-slider">
										<summary>Show description</summary>
										<div className="description-slider-body">
											<p className="featured-description">{featuredVideo.description}</p>
										</div>
									</details>
								</div>
							</article>
						) : null}

						<div className="video-grid">
							{gridVideos.map((video) => (
								<article className="video-card" key={video.id}>
									<div className="video-thumb">
										<img src={video.thumbnailUrl} alt={video.title} />
										<span className="duration-badge">{video.duration}</span>
									</div>

									<div className="video-content">
										<h3>{video.title}</h3>
										<p className="channel-name">{video.channelTitle}</p>
										<p className="card-meta">
											{video.views} views · {video.publishedAt}
										</p>
										<details className="description-slider">
											<summary>Show description</summary>
											<div className="description-slider-body">
												<p className="card-description">{video.description}</p>
											</div>
										</details>
									</div>
								</article>
							))}
						</div>
					</>
				)}
			</section>
		</main>
	)
}

export default App
