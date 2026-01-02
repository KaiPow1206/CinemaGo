import sequelize from '../../config/connect.js';
import axios from "axios";
import initModels from "../../models/init-models.js";
import dotenv from 'dotenv';
import { Op } from 'sequelize';



const model = initModels(sequelize);
dotenv.config();

const adminSyncGenres = async (req, res) => {
  try {
    const API_KEY = process.env.TMDB_API_KEY;
    const url = `https://api.themoviedb.org/3/genre/movie/list?api_key=${API_KEY}&language=vi-VN`;

    const response = await axios.get(url);
    const genres = response.data.genres;

    for (const g of genres) {
      await model.theloai.upsert({
        tmdb_id: g.id,
        ten_the_loai: g.name,
      });
    }

    res.status(200).json({ message: "Đã sync thể loại thành công" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const adminSyncMovies = async (req, res) => {
  try {
    const API_KEY = process.env.TMDB_API_KEY;

    // Lấy phim đang chiếu & sắp chiếu ở VN
    const urls = [
      `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=vi-VN&region=VN`,
      `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}&language=vi-VN&region=VN`
    ];

    let allMovies = [];

    for (const url of urls) {
      const { data } = await axios.get(url);
      allMovies = [...allMovies, ...data.results];
    }

    const now = new Date();
    const oneYearAgo = new Date();
    const threeMonthAgo = new Date();
    const oneYearAhead = new Date();
    oneYearAgo.setFullYear(now.getFullYear() - 1);
    threeMonthAgo.setMonth(now.getMonth() - 3);
    oneYearAhead.setFullYear(now.getFullYear() +1);

    for (const m of allMovies) {
      const release = m.release_date ? new Date(m.release_date) : null;
      if (!release) continue;

      // Bỏ phim quá cũ hoặc quá xa
      if (release < oneYearAgo || release > oneYearAhead) continue;

      // ---- Lấy info chi tiết + trailer ----
      const detailRes = await axios.get(
        `https://api.themoviedb.org/3/movie/${m.id}?api_key=${API_KEY}&append_to_response=videos`
      );

      const data = detailRes.data;

      let trailerUrl = null;
      const trailer = data.videos?.results?.find(
        (v) => v.type === "Trailer" && v.site === "YouTube"
      );
      if (trailer) {
        trailerUrl = `https://www.youtube.com/watch?v=${trailer.key}`;
      }

      // ---- Upsert phim ----
      await model.phim.upsert({
        tmdb_id: m.id,
        ten_phim: data.title,
        thoi_luong: data.runtime || null,
        danh_gia: data.vote_average,
        mo_ta: data.overview,
        trailer_url: trailerUrl,
        poster_url: `https://image.tmdb.org/t/p/w500${data.poster_path}`,
        backdrop_url: `https://image.tmdb.org/t/p/original${data.backdrop_path}`,
        ngay_cong_chieu: data.release_date,
      });
      const phim = await model.phim.findOne({
        where: { tmdb_id: m.id },
      });
      // ---- Gắn thể loại ----
      if (data.genres && data.genres.length) {
        for (const g of data.genres) {
          const theloai = await model.theloai.findOne({
            where: { tmdb_id: g.id },
          });

          if (theloai) {
            await model.phim_theloai.findOrCreate({
              where: {
                id_phim: phim.id_phim,
                id_the_loai: theloai.id_the_loai,
              },
            });
          }
        }
      }
    }

    const deleted = await model.phim.destroy({
      where: {
        [Op.or]: [
          { backdrop_url: { [Op.like]: "%null%" } },
          { ngay_cong_chieu: { [Op.lt]: oneYearAgo } },
          { ngay_cong_chieu: { [Op.gt]: oneYearAhead } },
          { ngay_cong_chieu: { [Op.lt]: threeMonthAgo } },
        ]
      }
    });
    console.log(deleted)
    res.status(200).json({ message: "✅ Đã sync phim thành công" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};


export {
  adminSyncGenres,
  adminSyncMovies,
};
