class DataManager {
    constructor(apiUrl) {
      this.apiUrl = apiUrl;
      this.cache = new Map();
      this.controller = null;
    }

    async fetchData(endpoint, retries = 3) {
      const url = `${this.apiUrl}${endpoint}`;
  
      if (this.cache.has(url)) {
        console.log(" Отримано з кешу:", url);
        return this.cache.get(url);
      }
  
      this.controller = new AbortController();
  
      for (let attempt = 1; attempt <= retries; attempt++) {
        try {
          const response = await fetch(url, { signal: this.controller.signal });
          if (!response.ok) throw new Error(`Помилка HTTP ${response.status}`);
  
          const data = await response.json();
          this.cache.set(url, data); 
          console.log(" Дані завантажено:", url);
          return data;
  
        } catch (error) {
          if (error.name === "AbortError") {
            console.warn(" Запит скасовано:", url);
            throw error;
          }
  
          console.warn(`⚠️ Спроба ${attempt} не вдалася (${error.message})`);
          if (attempt === retries) throw new Error(" Неможливо завантажити дані після кількох спроб");
          await this.delay(1000 * attempt);
        }
      }
    }
  
    async filterData(data, predicate) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(data.filter(predicate));
        }, 300);
      });
    }
  
    async sortData(data, key, ascending = true) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const sorted = [...data].sort((a, b) =>
            ascending ? a[key] > b[key] ? 1 : -1 : a[key] < b[key] ? 1 : -1
          );
          resolve(sorted);
        }, 300);
      });
    }
  
    async getPage(data, page = 1, limit = 10) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const start = (page - 1) * limit;
          const end = start + limit;
          resolve(data.slice(start, end));
        }, 200);
      });
    }
  
    cancelRequest() {
      if (this.controller) {
        this.controller.abort();
        this.controller = null;
      }
    }
  
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  }
  
  function debounce(fn, delay = 500) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }
  
  (async () => {
    const manager = new DataManager("https://jsonplaceholder.typicode.com");
  
    try {

      const posts = await manager.fetchData("/posts");
  
      console.log("\n🔹 Всього постів:", posts.length);
  
      const filtered = await manager.filterData(posts, p => p.userId === 1);
      console.log("\n📋 Пости користувача №1:", filtered.length);
  
      const sorted = await manager.sortData(filtered, "title", true);
      console.log("\n🔠 Перший відсортований пост:", sorted[0]);
  
      const page1 = await manager.getPage(sorted, 1, 5);
      console.log("\n📄 Перша сторінка (5 постів):", page1.map(p => p.id));
  
    } catch (err) {
      console.error(" Помилка:", err.message);
    }
  
    const search = debounce(async (query) => {
      console.log(`🔍 Пошук постів з "${query}"...`);
      const posts = await manager.fetchData("/posts");
      const results = posts.filter(p => p.title.includes(query));
      console.log(`Знайдено ${results.length} постів`);
    }, 1000);
  
    search("qui");
    search("quia");
    search("qui est");
  })();
  