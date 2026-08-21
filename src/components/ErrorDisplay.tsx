interface Props {
  error: string
  onRetry: () => void
  title?: string
  actionLabel?: string
}

const ERROR_DETAILS: Record<string, { title: string; description: string; suggestion: string }> = {
  'research-failed': {
    title: 'Job Research Failed',
    description: 'We couldn\'t complete the job market research. This might be due to API limits, network issues, or no jobs found for your criteria.',
    suggestion: 'Try again in a moment or try a different job title',
  },
  'serper-request-failed': {
    title: 'Live Search Provider Unavailable',
    description: 'The Serper search provider rejected or could not complete the live request.',
    suggestion: 'Retry the research and check provider status if the issue continues',
  },
  'extraction-failed': {
    title: 'Analysis Failed',
    description: 'We couldn\'t analyze the job requirements. The AI extraction service encountered an issue.',
    suggestion: 'Ensure your previous research completed successfully and try again',
  },
  'groq-request-failed': {
    title: 'AI Provider Unavailable',
    description: 'The Groq analysis provider rejected or could not complete the extraction request.',
    suggestion: 'Retry the analysis after a short wait',
  },
  'no-extracted-results': {
    title: 'No Verified Requirements Extracted',
    description: 'The researched postings did not contain enough explicit requirement text for a verified extraction.',
    suggestion: 'Research again with a broader target or review the source postings',
  },
  'gap-analysis-failed': {
    title: 'Gap Analysis Failed',
    description: 'We couldn\'t calculate your skill gaps. Make sure you have data from the research and analysis steps.',
    suggestion: 'Complete all previous modules before analyzing your gaps',
  },
  'roadmap-generation-failed': {
    title: 'Roadmap Generation Failed',
    description: 'We couldn\'t generate your personalized roadmap. An error occurred during processing.',
    suggestion: 'Make sure your skill gap analysis completed and try again',
  },
  'serper-api-error': {
    title: 'Search Service Unavailable',
    description: 'The job search API is experiencing issues. This is usually temporary.',
    suggestion: 'Wait a moment and try your research again',
  },
  'groq-api-error': {
    title: 'AI Analysis Service Unavailable',
    description: 'The AI analysis service is temporarily unavailable or rate-limited.',
    suggestion: 'Wait a few moments and retry your analysis',
  },
  'no-results': {
    title: 'No Jobs Found',
    description: 'We couldn\'t find any job postings matching your criteria.',
    suggestion: 'Try a broader job title or remove the company filter to search the general market',
  },
  'rate-limit': {
    title: 'Too Many Requests',
    description: 'You\'ve exceeded the API request limit. Please wait before trying again.',
    suggestion: 'Wait a few minutes before retrying your search',
  },
  'network-error': {
    title: 'Network Error',
    description: 'We couldn\'t connect to the service. Check your internet connection.',
    suggestion: 'Verify your connection and try again',
  },
}

export default function ErrorDisplay({ error, onRetry, actionLabel = 'Try Again' }: Props) {
  const errorInfo = ERROR_DETAILS[error] || {
    title: 'Something Went Wrong',
    description: 'An unexpected error occurred. Please try again.',
    suggestion: 'If the problem persists, try reloading the page',
  }

  return (
    <div className="border border-[#4a2418] bg-[#0B0B0B] p-7 md:p-9">
      <div className="flex items-start gap-4">
        <div className="text-[#D4AF37] text-[10px] tracking-[0.25em] uppercase mt-1">Error</div>
        <div className="flex-1">
          <p className="text-[#F5F5F5] font-semibold text-lg mb-2">{errorInfo.title}</p>
          <p className="text-[#9A9A9A] text-sm leading-relaxed mb-3">{errorInfo.description}</p>
          <p className="text-[#666] text-sm italic">Suggestion: {errorInfo.suggestion}</p>
          <button
            onClick={onRetry}
            className="mt-6 px-6 py-3 bg-[#D4AF37] text-[#050505] text-[10px] tracking-[0.25em] uppercase font-bold hover:bg-[#F5D76E] transition-colors"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
