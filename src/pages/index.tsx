import { useRouter } from "next/router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import ReactPaginate from "react-paginate";
import { useFetchPostsQuery } from "../features/api/apiSlice";
import styles from "../styles/Home.module.scss";

const PER_PAGE = 10;
const MAX_PAGES_TO_SHOW = 10;

type FormData = { q: string };

export default function Home() {
  const router = useRouter();
  const { query } = router;
  const page = Number(query.page ?? 1);
  const q = typeof query.q === "string" ? query.q : "";

  const { register, handleSubmit, setValue } = useForm<FormData>({
    defaultValues: { q }
  });

  useEffect(() => {
    setValue("q", q);
  }, [q, setValue]);

  const { data, isLoading, isError } = useFetchPostsQuery({
    page,
    limit: PER_PAGE,
    title: q || undefined,
  });

  const total = data?.total ?? 0;
  const pageCount = Math.min(Math.ceil(total / PER_PAGE), MAX_PAGES_TO_SHOW);

  const onSearch = (values: FormData) => {
    router.push(
      {
        pathname: "/",
        query: { ...(values.q ? { q: values.q } : {}), page: 1 },
      },
      undefined,
      { shallow: true }
    );
  };

  const handlePageClick = (selectedItem: { selected: number }) => {
    const selectedPage = selectedItem.selected + 1;
    router.push(
      {
        pathname: "/",
        query: { ...(q ? { q } : {}), page: selectedPage },
      },
      undefined,
      { shallow: true }
    );
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.home_title}>Посты</h1>

      <form onSubmit={handleSubmit(onSearch)} className={styles.searchForm}>
        <input {...register("q")} placeholder="Поиск по заголовку..." />
        <button type="submit">Найти</button>
        <button
          type="button"
          onClick={() => {
            setValue("q", "");
            router.push({ pathname: "/", query: {} }, undefined, {
              shallow: true,
            });
          }}
        >
          Сброс
        </button>
      </form>

      {isLoading && <p>Загружаем...</p>}
      {isError && <p>Ошибка загрузки</p>}

      <ul className={styles.list}>
        {data?.data.map((post) => (
          <li key={post.id} className={styles.item}>
            <a href={`/posts/${post.id}`} className={styles.title}>
              {post.title}
            </a>
            <p className={styles.desc}>{post.body.slice(0, 120)}...</p>
          </li>
        ))}
      </ul>

      {pageCount > 0 && (
        <ReactPaginate
          pageCount={pageCount}
          forcePage={page - 1}
          marginPagesDisplayed={1}
          pageRangeDisplayed={3}
          onPageChange={handlePageClick}
          containerClassName={styles.paginator}
          activeClassName={styles.active}
          pageLinkClassName={styles.pageLink}
          previousLabel={"←"}
          nextLabel={"→"}
        />
      )}
    </div>
  );
}
