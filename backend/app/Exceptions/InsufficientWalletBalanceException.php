<?php

namespace App\Exceptions;

use DomainException;

class InsufficientWalletBalanceException extends DomainException
{
    public function __construct(public readonly float $balance, public readonly float $requested)
    {
        parent::__construct(sprintf(
            'Insufficient wallet balance: %.3f KWD available, %.3f KWD requested.',
            $balance,
            $requested
        ));
    }
}
