import filter from 'leo-profanity'

filter.loadDictionary('en')
filter.add(filter.getDictionary('ru'))

const clean = (text) => filter.clean(text)

export default clean