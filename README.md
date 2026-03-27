# RantelTaskManager

Тестовое задание для компании ООО "Рантел".

## Запуск

1. Установка зависимостей:

```bash
npm install
```

2. Запуска mock-API (JSON Server):

```bash
npx json-server --watch db.json --port 3000
```

3. Запуск приложения:

```bash
npm start
```
App: http://localhost:4200
API: http://localhost:3000

## Ключевые фишки

- CRUD-операции с задачами (create, update, delete)
- Межвкладочное взаимодействие (BroadcastChannel)
- Фильтрация (статус, приоритет, срок)
- Сортировка (дата, приоритет)
- Reactive Forms + валидация
- Юнит-тесты (сервисы + компоненты)

## Стек

- Angular 19 (Standalone Components)
- TypeScript (strict mode)
- RxJS
- Signals
- Angular Material
- json-server (mock backend)
- Jasmine/Karma (для тестов)

## Архитектура

Для деталей о структуре проекта, state management и межвкладочной синхронизации смотрите файл [ARCHITECTURE.md](https://github.com/bnantares/rantel-task-manager/blob/master/ARCHITECTURE.md)
