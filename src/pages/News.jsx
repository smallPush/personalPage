import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Notices from '../components/Notices';
import './News.css';

function News({ initialPosts }) {
    const { id } = useParams();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    return (
        <div className={`page-wrap editorial-page${id ? ' news-page--article' : ''}`}>
            <Notices singleNoticeId={id} initialPosts={initialPosts} />
        </div>
    );
}

export default News;
