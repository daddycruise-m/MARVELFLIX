class MovieExplorer {

    constructor() {

        this.API_KEY = "a63124d75d8a710bb1fa945b01fcbff9";

        this.BASE_URL = "https://api.themoviedb.org/3";

        this.IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

        this.genres = {};

        this.currentFilters = {
            genre: "",
            year: "",
            sort: ""
        };

        this.init();

    }


    async init() {

        this.setupEventListeners();

        await this.loadGenres();

        this.setupYearFilter();

        await this.loadTrendingMovies();

        await this.loadMovies();

    }


    setupEventListeners() {

        const searchInput = document.getElementById("search-input");

        const genreFilter = document.getElementById("genrefilter");

        const yearFilter = document.getElementById("yearfilter");

        const sortFilter = document.getElementById("sortfilter");

        const clearBtn = document.getElementById("clearBtn");

        const trendingPrev = document.getElementById("trendingPrev");

        const trendingNext = document.getElementById("trendingNext");

        let timeout;

        searchInput.addEventListener("input", (e) => {

            clearTimeout(timeout);

            timeout = setTimeout(() => {

                this.handleSearch(e.target.value);

            },500);

        });

        genreFilter.addEventListener("change",()=>{

            this.handleFilterChange();

        });

        yearFilter.addEventListener("change",()=>{

            this.handleFilterChange();

        });

        sortFilter.addEventListener("change",()=>{

            this.handleFilterChange();

        });

        clearBtn.addEventListener("click",()=>{

            this.clearAllFilters();

        });

        trendingPrev.addEventListener("click",()=>{

            this.scrollCarousel("prev");

        });

        trendingNext.addEventListener("click",()=>{

            this.scrollCarousel("next");

        });

    }



    async loadGenres(){

        try{

            const response = await fetch(

                `${this.BASE_URL}/genre/movie/list?api_key=${this.API_KEY}`

            );

            const data = await response.json();

            this.genres = {};

            data.genres.forEach((genre)=>{

                this.genres[genre.id]=genre.name;

            });

            const select=document.getElementById("genrefilter");

            data.genres.forEach((genre)=>{

                const option=document.createElement("option");

                option.value=genre.id;

                option.textContent=genre.name;

                select.appendChild(option);

            });

        }

        catch(error){

            console.log(error);

        }

    }



    setupYearFilter(){

        const select=document.getElementById("yearfilter");

        const currentYear=new Date().getFullYear();

        for(let year=currentYear;year>=1990;year--){

            const option=document.createElement("option");

            option.value=year;

            option.textContent=year;

            select.appendChild(option);

        }

    }



    async handleSearch(query){

        if(query.trim()===""){

            this.loadFilteredMovies();

            return;

        }

        try{

            document.getElementById("moviesGrid").innerHTML=

            `<div class="loading">Searching...</div>`;

            const response=await fetch(

`${this.BASE_URL}/search/movie?api_key=${this.API_KEY}&query=${encodeURIComponent(query)}`

            );

            const data=await response.json();

            let movies=data.results;

            movies=this.applyFilters(movies);

            this.displayMovies(movies,"moviesGrid");

        }

        catch(error){

            console.log(error);

        }

    }



    async handleFilterChange(){

        this.currentFilters.genre=document.getElementById("genrefilter").value;

        this.currentFilters.year=document.getElementById("yearfilter").value;

        this.currentFilters.sort=document.getElementById("sortfilter").value;

        const search=document.getElementById("search-input").value.trim();

        if(search){

            this.handleSearch(search);

        }

        else{

            this.loadFilteredMovies();

        }

    }



    applyFilters(movies){

        let filtered=[...movies];

        if(this.currentFilters.genre){

            filtered=filtered.filter(movie=>

                movie.genre_ids.includes(Number(this.currentFilters.genre))

            );

        }

        if(this.currentFilters.year){

            filtered=filtered.filter(movie=>

                movie.release_date &&

                movie.release_date.startsWith(this.currentFilters.year)

            );

        }

        switch(this.currentFilters.sort){

            case "vote_average.desc":

                filtered.sort((a,b)=>b.vote_average-a.vote_average);

                break;

            case "release_date.desc":

                filtered.sort(

(a,b)=>new Date(b.release_date)-new Date(a.release_date)

                );

                break;

            case "title.asc":

                filtered.sort((a,b)=>a.title.localeCompare(b.title));

                break;
        }

        return filtered;

    }

        async loadTrendingMovies() {

        try {

            const response = await fetch(
                `${this.BASE_URL}/trending/movie/week?api_key=${this.API_KEY}`
            );

            const data = await response.json();

            this.displayMovies(data.results, "trendingCarousel");

        } catch (error) {

            console.error(error);

            document.getElementById("trendingCarousel").innerHTML =
                `<div class="loading">Unable to load trending movies.</div>`;

        }

    }



    async loadMovies() {

        await this.loadFilteredMovies();

    }



    async loadFilteredMovies() {

        try {

            document.getElementById("moviesGrid").innerHTML =
                `<div class="loading">Loading movies...</div>`;

            let url =
                `${this.BASE_URL}/discover/movie?api_key=${this.API_KEY}`;

            if (this.currentFilters.genre) {

                url += `&with_genres=${this.currentFilters.genre}`;

            }

            if (this.currentFilters.year) {

                url += `&primary_release_year=${this.currentFilters.year}`;

            }

            if (
                this.currentFilters.sort &&
                this.currentFilters.sort !== "title.asc"
            ) {

                url += `&sort_by=${this.currentFilters.sort}`;

            }

            const response = await fetch(url);

            const data = await response.json();

            let movies = data.results;

            if (this.currentFilters.sort === "title.asc") {

                movies.sort((a, b) =>
                    a.title.localeCompare(b.title)
                );

            }

            this.displayMovies(movies, "moviesGrid");

        } catch (error) {

            console.error(error);

        }

    }



    displayMovies(movies, containerId) {

        const container = document.getElementById(containerId);

        container.innerHTML = "";

        if (!movies || movies.length === 0) {

            container.innerHTML = `
                <div class="loading">
                    No movies found.
                </div>
            `;

            return;

        }

        movies.forEach(movie => {

            container.innerHTML += this.createMovieCard(movie);

        });

    }



    createMovieCard(movie) {

        const poster = movie.poster_path
            ? `${this.IMAGE_BASE_URL}${movie.poster_path}`
            : "https://via.placeholder.com/500x750?text=No+Image";

        const year = movie.release_date
            ? movie.release_date.substring(0, 4)
            : "N/A";

        const genres = movie.genre_ids
            .map(id => this.genres[id])
            .filter(Boolean)
            .slice(0, 3)
            .join(", ");

        return `

        <div class="movie-card">

            <img
                src="${poster}"
                alt="${movie.title}"
                class="movie-poster"
            >

            <div class="movie-info">

                <h3 class="movie-title">
                    ${movie.title}
                </h3>

                <p class="movie-year">
                    ${year}
                </p>

                <p class="movie-rating">
                    ⭐ ${movie.vote_average.toFixed(1)}
                </p>

                <p class="movie-genre">
                    ${genres}
                </p>

            </div>

        </div>

        `;

    }



    scrollCarousel(direction) {

        const carousel = document.getElementById("trendingCarousel");

        const amount = 350;

        if (direction === "next") {

            carousel.scrollBy({

                left: amount,

                behavior: "smooth"

            });

        } else {

            carousel.scrollBy({

                left: -amount,

                behavior: "smooth"

            });

        }

    }



    clearAllFilters() {

        document.getElementById("search-input").value = "";

        document.getElementById("genrefilter").value = "";

        document.getElementById("yearfilter").value = "";

        document.getElementById("sortfilter").value = "";

        this.currentFilters = {

            genre: "",

            year: "",

            sort: ""

        };

        this.loadMovies();

    }

    }

// Start the application
document.addEventListener("DOMContentLoaded", () => {
    new MovieExplorer();
});