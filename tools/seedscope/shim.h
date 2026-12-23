#include <pthread.h>
#ifdef __wasm__
static inline void ss_pe(void*p){(void)p;__builtin_trap();}
#define pthread_exit ss_pe
#endif
