const fs = require('fs');
const path = require('path');

const targetFile = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-document-picker',
  'android',
  'src',
  'main',
  'java',
  'com',
  'reactnativedocumentpicker',
  'RNDocumentPickerModule.java',
);

if (!fs.existsSync(targetFile)) {
  process.exit(0);
}

let source = fs.readFileSync(targetFile, 'utf8');

if (!source.includes('GuardedResultAsyncTask') && source.includes('extends AsyncTask<Void, Void, ReadableArray>')) {
  process.exit(0);
}

source = source
  .replace('import android.net.Uri;\n', 'import android.net.Uri;\nimport android.os.AsyncTask;\n')
  .replace("import com.facebook.react.bridge.GuardedResultAsyncTask;\n", '')
  .replace("import com.facebook.react.bridge.ReactContext;\n", '')
  .replace(
    'private static class ProcessDataTask extends GuardedResultAsyncTask<ReadableArray> {',
    'private static class ProcessDataTask extends AsyncTask<Void, Void, ReadableArray> {',
  )
  .replace(
    '    protected ProcessDataTask(ReactContext reactContext, List<Uri> uris, String copyTo, Promise promise) {\n' +
      '      super(reactContext.getExceptionHandler());\n' +
      '      this.weakContext = new WeakReference<>(reactContext.getApplicationContext());',
    '    protected ProcessDataTask(ReactApplicationContext reactContext, List<Uri> uris, String copyTo, Promise promise) {\n' +
      '      this.weakContext = new WeakReference<>(reactContext.getApplicationContext());',
  )
  .replace(
    '    protected ReadableArray doInBackgroundGuarded() {',
    '    protected ReadableArray doInBackground(Void... voids) {',
  )
  .replace(
    '    protected void onPostExecuteGuarded(ReadableArray readableArray) {',
    '    protected void onPostExecute(ReadableArray readableArray) {',
  );

fs.writeFileSync(targetFile, source);
