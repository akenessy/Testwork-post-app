import { useRouter } from 'next/router'
import Link from 'next/link'
import { useFetchCommentsByPostQuery, useFetchPostByIdQuery } from '../../features/api/apiSlice'
import styles from '../../styles/Post.module.scss'

export default function PostPage() {
  const router = useRouter()
  const id = Number(router.query.id)

  const { data: post, isLoading: postLoading } = useFetchPostByIdQuery(id, { skip: !id })
  const { data: comments, isLoading: commentsLoading } = useFetchCommentsByPostQuery(id, { skip: !id })

  if (!id) return <div>Неверный ID</div>

  return (
    <div className={styles.container}>
      <Link href="/">← Вернуться к списку</Link>

      {postLoading ? (
        <p>Загружаем пост...</p>
      ) : (
        <>
          <h1 className={styles.title}><span>Заголовок:</span> {post?.title}</h1>
          <p>{post?.body}</p>
        </>
      )}

      <h2 className={styles.comment_title}>Комментарии</h2>
      {commentsLoading ? (
        <p>Загружаем комментарии...</p>
      ) : (
        <ul className={styles.comments}>
          {comments?.map((c) => (
            <li key={c.id} className={styles.comment}>
                <div className={styles.email}>
                    <div className={styles.avatar}>{c.email[0].toUpperCase()}</div>
                    {c.email}
                </div>
                <b>{c.name}</b>
                <p>{c.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
