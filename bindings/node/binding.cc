#include <napi.h>

typedef struct TSLanguage TSLanguage;

extern "C" TSLanguage *tree_sitter_bfm();

static Napi::Value GetLanguage(const Napi::CallbackInfo &info) {
  Napi::Env env = info.Env();
  auto *language = tree_sitter_bfm();
  return Napi::External<TSLanguage>::New(env, language);
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports["language"] = Napi::Function::New(env, GetLanguage);
  return exports;
}

NODE_API_MODULE(tree_sitter_bfm_binding, Init)
