import { sql } from './lessons/sql.mjs'
import { python } from './lessons/python.mjs'
export const registry = {
  SQL: {
    description: 'Explore databases, discover patterns and answer real-world business questions.',
    lessons: sql,
    assessment: [3, 16, 21, 33, 44, 64],
  },
  Python: {
    description: 'Write programs, automate everyday tasks and develop practical problem-solving skills.',
    lessons: python,
    assessment: [6, 16, 23, 32, 38, 67],
  },
}
export function recommend(score) {
  return score >= 5 ? 2 : score >= 3 ? 1 : 0
}
