import { Spinner } from '@/components/ui/spinner'

export function AppLoading() {
    return (
        <div className='flex flex-col justify-center items-center w-full h-full'>
            <Spinner className='size-12 stroke-neutral-400' />
            <div className='mt-3 text-neutral-400'>Loading</div>
        </div>
    )
}
